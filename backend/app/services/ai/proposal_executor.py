from abc import ABC, abstractmethod
from typing import Any

from sqlalchemy.orm import Session

from app.schemas.ai_proposal import Proposal
from app.services.ai.proposal_validator import ProposalValidator
from app.services.expense_service import ExpenseService
from app.services.preparation_service import PreparationService
from app.services.schedule_service import ScheduleService


class ProposalExecutionNotImplementedError(NotImplementedError):
    pass


class ProposalExecutionNotAllowed(ValueError):
    pass


class ProposalExecutor(ABC):
    @abstractmethod
    def execute(self, db: Session, proposal: Proposal, *, trip_id: int) -> list[Any]:
        """Execute an already approved proposal through application services."""


class ServiceProposalExecutor(ProposalExecutor):
    def __init__(
        self,
        schedule_service: ScheduleService,
        preparation_service: PreparationService,
        expense_service: ExpenseService
    ) -> None:
        self._schedule_service = schedule_service
        self._preparation_service = preparation_service
        self._expense_service = expense_service

    def execute(self, db: Session, proposal: Proposal, *, trip_id: int) -> list[Any]:
        result = ProposalValidator().validate(db, trip_id, proposal)
        if not result.valid or result.has_error:
            raise ProposalExecutionNotAllowed("; ".join(result.errors))
        raise ProposalExecutionNotImplementedError(
            "Proposal CRUD execution is not implemented."
        )
