from abc import ABC, abstractmethod
import logging

from sqlalchemy.orm import Session

from app.schemas.ai_proposal import Proposal
from app.schemas.schedule import ScheduleCreate, ScheduleMoveDayRequest
from app.services.ai.execution_result import ExecutedOperation, ExecutionResult
from app.services.ai.proposal_validator import ProposalValidator
from app.services.expense_service import ExpenseService
from app.services.preparation_service import PreparationService
from app.services.schedule_service import ScheduleService
from app.services.transaction_service import transaction_service


logger = logging.getLogger(__name__)


class ProposalExecutionNotImplementedError(NotImplementedError):
    pass


class ProposalExecutionNotAllowed(ValueError):
    pass


class ProposalExecutor(ABC):
    @abstractmethod
    def execute(self, db: Session, proposal: Proposal, *, trip_id: int) -> ExecutionResult:
        """Execute an already approved proposal through application services."""


class ServiceProposalExecutor(ProposalExecutor):
    def __init__(
        self,
        schedule_service: ScheduleService,
        preparation_service: PreparationService,
        expense_service: ExpenseService,
        *,
        validator=None,
        transactions=transaction_service
    ) -> None:
        self._schedule_service = schedule_service
        self._preparation_service = preparation_service
        self._expense_service = expense_service
        self._validator = validator
        self._transactions = transactions

    def execute(self, db: Session, proposal: Proposal, *, trip_id: int) -> ExecutionResult:
        """Execute a caller-approved proposal. No HTTP approval flow is wired yet."""
        warnings = []
        completed = []
        active_index = None
        try:
            with self._transactions.atomic(db):
                result = (self._validator or ProposalValidator()).validate(db, trip_id, proposal)
                warnings = list(result.warnings)
                if not result.valid or result.has_error:
                    raise ProposalExecutionNotAllowed("; ".join(result.errors))
                # TODO: Preparation/Expense execution after their validators exist.
                if proposal.proposal_type != "SCHEDULE":
                    raise ProposalExecutionNotAllowed("Only Schedule proposals can execute.")
                for index, operation in enumerate(proposal.operations, start=1):
                    active_index = index
                    logger.info("Proposal operation started index=%s type=%s", index, operation.operation_type)
                    schedule_id = self._execute_schedule(db, trip_id, operation)
                    completed.append(ExecutedOperation(
                        index=index, operation_type=operation.operation_type,
                        schedule_id=schedule_id
                    ))
                    logger.info("Proposal operation completed (pending commit) index=%s", index)
                active_index = None
            logger.info("Proposal transaction committed operations=%s", len(completed))
            return ExecutionResult(success=True, executed_operations=completed, warnings=warnings)
        except ProposalExecutionNotAllowed:
            raise
        except Exception:
            # Never log changes, model text, SQL, or exception strings.
            logger.info("Proposal execution failed operation=%s; no operations committed", active_index)
            return ExecutionResult(
                success=False, failed_operation=active_index, warnings=warnings,
                error="Proposal execution failed; no operations were committed."
            )

    def _execute_schedule(self, db, trip_id, operation):
        changes = dict(operation.changes)
        kind = operation.operation_type
        schedule_id = changes.pop("schedule_id", None)
        service = self._schedule_service
        if kind == "CREATE":
            request = ScheduleCreate(
                trip_id=trip_id,
                sort_order=service.get_next_sort_order(db, trip_id, changes["day_no"]),
                # Match the existing ScheduleForm default when AI omits category.
                **{"category": "TRANSPORT", **changes}
            )
            return service.create_schedule(db, request).id
        if kind == "UPDATE":
            current = service.get_schedule(db, schedule_id)
            values = current.model_dump(include=set(ScheduleCreate.model_fields))
            request = ScheduleCreate(**{**values, **changes})
            updated = service.update_schedule(db, schedule_id, request)
            if updated is None:
                raise RuntimeError("Schedule disappeared before update.")
            return updated.id
        if kind == "DELETE":
            if not service.delete_schedule(db, schedule_id):
                raise RuntimeError("Schedule disappeared before delete.")
            return schedule_id
        if kind == "MOVE_DAY":
            return service.move_schedule_day(
                db, schedule_id, ScheduleMoveDayRequest(day_no=changes["day_no"])
            ).id
        if kind == "DUPLICATE":
            return service.duplicate_schedule(db, schedule_id).id
        raise ProposalExecutionNotAllowed("Unsupported Schedule operation.")
