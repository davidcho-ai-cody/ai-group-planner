import unittest
from datetime import date, datetime
from types import SimpleNamespace
from unittest.mock import Mock, patch

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.schemas.ai_proposal import Proposal, ProposalOperation
from app.services.ai.proposal_validator import ProposalValidator
from app.services.ai.validation_result import ValidationResult
from app.services.ai.proposal_executor import (
    ServiceProposalExecutor, ProposalExecutionNotAllowed,
    ProposalExecutionNotImplementedError
)


class ProposalValidatorTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        self.db = Session(self.engine)
        self.trip = SimpleNamespace(id=1, start_date=date(2026, 9, 10), end_date=date(2026, 9, 12))
        self.items = [SimpleNamespace(
            id=i, trip_id=1, day_no=1, title=f"item {i}", content=None,
            location=None, memo=None, category="FOOD",
            start_time=datetime(2026, 9, 10, hour),
            end_time=datetime(2026, 9, 10, hour + 1)
        ) for i, hour in [(1, 12), (2, 14)]]
        self.trips = Mock()
        self.trips.get_trip.return_value = self.trip
        self.schedules = Mock()
        self.schedules.get_schedules.return_value = self.items
        self.validator = ProposalValidator(self.trips, self.schedules)

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def proposal(self, kind="UPDATE", **changes):
        return Proposal(proposal_type="SCHEDULE", summary="Test", operations=[
            ProposalOperation(operation_type=kind, target="SCHEDULE", changes=changes)
        ])

    def check(self, proposal):
        return self.validator.validate(self.db, 1, proposal)

    def test_supported_operations(self):
        for kind, changes in [
            ("CREATE", {"title": "New", "day_no": 2}),
            ("UPDATE", {"schedule_id": 1, "title": "Changed"}),
            ("DELETE", {"schedule_id": 1}),
            ("MOVE_DAY", {"schedule_id": 1, "day_no": 3}),
            ("DUPLICATE", {"schedule_id": 1})
        ]:
            with self.subTest(kind=kind):
                self.assertTrue(self.check(self.proposal(kind, **changes)).valid)

    def test_invalid_changes(self):
        cases = [
            ("CREATE", {"title": "New", "day_no": 1, "schedule_id": None}),
            ("CREATE", {"day_no": 1}),
            ("CREATE", {"title": " ", "day_no": 1}),
            ("CREATE", {"title": "New", "day_no": True}),
            ("CREATE", {"title": "New", "day_no": 4}),
            ("UPDATE", {"schedule_id": 1}),
            ("UPDATE", {"schedule_id": 1, "day_no": 2}),
            ("UPDATE", {"schedule_id": 1, "title": 42}),
            ("UPDATE", {"schedule_id": 1, "start_time": "2026-09-10T15:00:00"}),
            ("UPDATE", {"schedule_id": 1, "start_time": "bad"}),
            ("UPDATE", {"schedule_id": 1, "start_time": "2026-09-10T12:00:00Z"}),
            ("MOVE_DAY", {"schedule_id": 1, "day_no": 0}),
            ("CHECK", {"schedule_id": 1})
        ]
        for field in ("id", "trip_id", "created_at", "updated_at", "sort_order"):
            cases.append(("UPDATE", {"schedule_id": 1, field: 1}))
        for kind, changes in cases:
            with self.subTest(kind=kind, changes=changes):
                self.assertTrue(self.check(self.proposal(kind, **changes)).has_error)

    def test_all_existing_operations_require_owned_id(self):
        for kind in ("UPDATE", "DELETE", "MOVE_DAY", "DUPLICATE"):
            for schedule_id in (None, True, "1", 999):
                changes = {"schedule_id": schedule_id}
                if kind == "UPDATE":
                    changes["title"] = "Edit"
                if kind == "MOVE_DAY":
                    changes["day_no"] = 2
                self.assertFalse(self.check(self.proposal(kind, **changes)).valid)
        self.items[0].trip_id = 2
        self.assertFalse(self.check(self.proposal("DELETE", schedule_id=1)).valid)

    def test_common_validation(self):
        self.assertFalse(self.check(None).valid)
        proposal = self.proposal("DELETE", schedule_id=1)
        for update in ({"summary": " "}, {"operations": []}, {"proposal_type": "EXPENSE"}):
            self.assertFalse(self.check(proposal.model_copy(update=update)).valid)
        proposal.operations[0].target = "EXPENSE"
        self.assertFalse(self.check(proposal).valid)
        self.trips.get_trip.return_value = None
        self.assertFalse(self.check(self.proposal("DELETE", schedule_id=1)).valid)

    def test_missing_changes(self):
        proposal = self.proposal("DELETE", schedule_id=1)
        proposal.operations = [ProposalOperation(operation_type="DELETE", target="SCHEDULE")]
        self.assertFalse(self.check(proposal).valid)

    def test_warning_is_not_error_and_does_not_mutate(self):
        result = self.check(self.proposal(schedule_id=1, start_time="2026-09-10T14:00:00", end_time="2026-09-10T15:00:00"))
        self.assertTrue(result.valid)
        self.assertTrue(result.warnings)
        self.assertEqual(self.items[0].start_time.hour, 12)
        self.assertFalse(self.db.new or self.db.dirty or self.db.deleted)

    def test_final_state_swap_has_no_transient_warning(self):
        proposal = self.proposal(schedule_id=1, start_time="2026-09-10T14:00:00", end_time="2026-09-10T15:00:00")
        proposal.operations += self.proposal(schedule_id=2, start_time="2026-09-10T12:00:00", end_time="2026-09-10T13:00:00").operations
        self.assertEqual(self.check(proposal).warnings, [])

    def test_delete_then_update_is_rejected(self):
        proposal = self.proposal("DELETE", schedule_id=1)
        proposal.operations += self.proposal(schedule_id=1, title="Changed").operations
        self.assertFalse(self.check(proposal).valid)

    def test_result_defaults_are_independent(self):
        first, second = ValidationResult(), ValidationResult()
        first.errors.append("error")
        self.assertEqual(second.errors, [])
        self.assertFalse(ValidationResult(valid=True, errors=["error"]).valid)

    def test_executor_gate_never_calls_crud(self):
        services = [Mock(), Mock(), Mock()]
        executor = ServiceProposalExecutor(*services)
        with patch("app.services.ai.proposal_executor.ProposalValidator") as validator:
            for result, exception in [
                (ValidationResult(errors=["Unsafe"]), ProposalExecutionNotAllowed),
                (ValidationResult(), ProposalExecutionNotImplementedError)
            ]:
                validator.return_value.validate.return_value = result
                with self.assertRaises(exception):
                    executor.execute(self.db, self.proposal("DELETE", schedule_id=1), trip_id=1)
        for service in services:
            self.assertEqual(service.mock_calls, [])


if __name__ == "__main__":
    unittest.main()
