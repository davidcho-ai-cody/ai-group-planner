"""Read-only business validation; JSON decoding belongs to PromptParser."""

from datetime import datetime, timedelta
from itertools import combinations

from sqlalchemy.orm import Session

from app.schemas.ai_proposal import Proposal, ProposalOperation
from app.services.ai.validation_result import ValidationResult
from app.services.schedule_service import schedule_service
from app.services.trip_service import trip_service


class ProposalValidator:
    EDITABLE_FIELDS = frozenset({
        "title", "content", "location", "memo", "category",
        "start_time", "end_time"
    })
    OPERATION_FIELDS = {
        "CREATE": EDITABLE_FIELDS | {"day_no"},
        "UPDATE": EDITABLE_FIELDS | {"schedule_id"},
        "DELETE": frozenset({"schedule_id"}),
        "MOVE_DAY": frozenset({"schedule_id", "day_no"}),
        "DUPLICATE": frozenset({"schedule_id"})
    }

    def __init__(self, trips=trip_service, schedules=schedule_service):
        self._trips = trips
        self._schedules = schedules

    def validate(self, db: Session, trip_id: int, proposal: Proposal | None) -> ValidationResult:
        if not isinstance(proposal, Proposal):
            return ValidationResult(errors=["Proposal is required."])
        if proposal.proposal_type != "SCHEDULE":
            return ValidationResult(errors=["Unsupported proposal_type."])
        return self.validate_schedule(db, trip_id, proposal)

    def validate_schedule(self, db: Session, trip_id: int, proposal: Proposal | None) -> ValidationResult:
        errors = []
        if not isinstance(proposal, Proposal):
            return ValidationResult(errors=["Proposal is required."])
        if proposal.proposal_type != "SCHEDULE":
            errors.append("Expected SCHEDULE proposal_type.")
        if not isinstance(proposal.summary, str) or not proposal.summary.strip():
            errors.append("Summary is required.")
        if not isinstance(proposal.operations, list) or not proposal.operations:
            errors.append("At least one operation is required.")
        if type(trip_id) is not int or trip_id < 1:
            errors.append("trip_id must be a positive integer.")
        if errors:
            return ValidationResult(errors=errors)

        # Prevent validation reads from autoflushing unrelated pending changes.
        with db.no_autoflush:
            trip = self._trips.get_trip(db, trip_id)
            if trip is None:
                return ValidationResult(errors=["Trip not found."])
            if not trip.start_date or not trip.end_date or trip.end_date < trip.start_date:
                return ValidationResult(errors=["Trip dates are invalid."])
            schedules = self._schedules.get_schedules(db, trip_id)

        # Work on detached value snapshots, never mutate ORM instances.
        state = {
            item.id: {field: getattr(item, field) for field in self.EDITABLE_FIELDS | {"day_no", "trip_id"}}
            for item in schedules
        }
        total_days = (trip.end_date - trip.start_date).days + 1
        touched = set()
        for index, operation in enumerate(proposal.operations, 1):
            try:
                self._apply_snapshot(operation, index, trip, total_days, state, touched)
            except ValueError as exc:
                errors.append(f"Operation {index}: {exc}")

        warnings = []
        # Compare the proposed final state, not transient intermediate swaps.
        for (left_id, left), (right_id, right) in combinations(state.items(), 2):
            if not ({left_id, right_id} & touched):
                continue
            times = [left.get("start_time"), left.get("end_time"), right.get("start_time"), right.get("end_time")]
            if not all(times):
                continue
            try:
                start_a, end_a, start_b, end_b = [self._datetime(value) for value in times]
                if start_a < end_b and start_b < end_a:
                    warnings.append(f"Time conflict between schedules {left_id} and {right_id}.")
            except (ValueError, TypeError):
                warnings.append(f"Unable to compare times for schedules {left_id} and {right_id}.")
        return ValidationResult(errors=errors, warnings=warnings)

    def _apply_snapshot(self, operation, index, trip, total_days, state, touched):
        if not isinstance(operation, ProposalOperation):
            raise ValueError("Operation is required.")
        kind = operation.operation_type
        if not isinstance(kind, str) or kind not in self.OPERATION_FIELDS:
            raise ValueError("Unsupported Schedule operation_type.")
        if operation.target != "SCHEDULE":
            raise ValueError("target must be SCHEDULE.")
        changes = operation.changes
        if not isinstance(changes, dict) or "changes" not in operation.model_fields_set:
            raise ValueError("changes is required and must be an object.")
        forbidden = set(changes) - self.OPERATION_FIELDS[kind]
        if forbidden:
            raise ValueError(f"Fields are not allowed: {', '.join(sorted(forbidden))}.")

        schedule_id = changes.get("schedule_id")
        if kind != "CREATE":
            if type(schedule_id) is not int or schedule_id < 1:
                raise ValueError("schedule_id must be a positive integer.")
            if schedule_id not in state or state[schedule_id]["trip_id"] != trip.id:
                raise ValueError("Schedule not found in this Trip (or already deleted).")
        if kind in {"CREATE", "MOVE_DAY"}:
            day = changes.get("day_no")
            if type(day) is not int or not 1 <= day <= total_days:
                raise ValueError("day_no is outside the Trip date range.")
        if kind == "UPDATE" and not (set(changes) & self.EDITABLE_FIELDS):
            raise ValueError("UPDATE requires an editable field.")
        for field in self.EDITABLE_FIELDS - {"start_time", "end_time"}:
            if field in changes:
                value = changes[field]
                if value is not None and not isinstance(value, str):
                    raise ValueError(f"{field} must be text or null.")
                if field in {"title", "category"} and (not value or not value.strip()):
                    raise ValueError(f"{field} must not be blank.")
                limit = {"title": 100, "category": 30, "location": 200}.get(field)
                if value and limit and len(value) > limit:
                    raise ValueError(f"{field} exceeds {limit} characters.")
        if kind == "CREATE" and not changes.get("title"):
            raise ValueError("CREATE requires title.")
        if kind == "DELETE":
            del state[schedule_id]
            return

        candidate = dict(state[schedule_id]) if kind != "CREATE" else {"trip_id": trip.id}
        candidate.update({key: value for key, value in changes.items() if key != "schedule_id"})
        for field in ("start_time", "end_time"):
            value = candidate.get(field)
            if value is not None:
                value = self._datetime(value)
                if kind == "MOVE_DAY":
                    target_date = trip.start_date + timedelta(days=changes["day_no"] - 1)
                    value = datetime.combine(target_date, value.timetz())
                candidate[field] = value
        start, end = candidate.get("start_time"), candidate.get("end_time")
        if start is not None and end is not None:
            try:
                if end < start:
                    raise ValueError("end_time must be on or after start_time.")
            except TypeError as exc:
                raise ValueError("start_time and end_time must use compatible timezones.") from exc
        key = -index if kind in {"CREATE", "DUPLICATE"} else schedule_id
        state[key] = candidate
        touched.add(key)

    @staticmethod
    def _datetime(value):
        if isinstance(value, datetime):
            return value
        if isinstance(value, str) and "T" in value:
            try:
                return datetime.fromisoformat(value)
            except ValueError:
                pass
        raise ValueError("Schedule times must be ISO datetime values or null.")
