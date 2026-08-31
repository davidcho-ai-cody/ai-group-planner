"""Real SQLite transactions with mocked failure points; never use planner.db."""

import unittest
from datetime import date, datetime
from unittest.mock import Mock

from sqlalchemy import create_engine, event
from sqlalchemy.orm import Session

from app.db.database import Base
from app.models.trip import Trip
from app.models.schedule import Schedule
from app.schemas.ai_proposal import Proposal, ProposalOperation
from app.schemas.schedule import ScheduleCreate, ScheduleMoveDayRequest
from app.services.ai.proposal_executor import ServiceProposalExecutor, ProposalExecutionNotAllowed
from app.services.schedule_service import ScheduleService
from app.services.transaction_service import transaction_service


class ProposalExecutorTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.db = Session(self.engine, autoflush=False)
        self.db.add(Trip(id=1, title="Trip", start_date=date(2026, 9, 10), end_date=date(2026, 9, 12)))
        self.db.add_all([Schedule(
            id=i, trip_id=1, day_no=1, sort_order=i, category="FOOD",
            title=f"Original {i}", memo="Keep memo", content="Keep content",
            start_time=datetime(2026, 9, 10, 10 + i),
            end_time=datetime(2026, 9, 10, 11 + i), is_completed=False
        ) for i in (1, 2)])
        self.db.commit()
        self.service = Mock(wraps=ScheduleService())
        self.preparation, self.expense = Mock(), Mock()
        self.executor = ServiceProposalExecutor(self.service, self.preparation, self.expense)
        self.commits, self.rollbacks = [], []
        event.listen(self.db, "after_commit", lambda session: self.commits.append(True))
        event.listen(self.db, "after_rollback", lambda session: self.rollbacks.append(True))

    def tearDown(self):
        self.db.close()
        self.engine.dispose()

    def op(self, kind, **changes):
        return ProposalOperation(operation_type=kind, target="SCHEDULE", changes=changes)

    def proposal(self, *operations):
        return Proposal(proposal_type="SCHEDULE", summary="Approved fixture", operations=list(operations))

    def execute(self, *operations):
        return self.executor.execute(self.db, self.proposal(*operations), trip_id=1)

    def snapshot(self):
        with Session(self.engine) as session:
            return [(s.id, s.title, s.day_no, s.sort_order, s.memo, s.content, s.start_time)
                    for s in session.query(Schedule).order_by(Schedule.id).all()]

    def test_all_operations_follow_order_and_commit_once(self):
        result = self.execute(
            self.op("UPDATE", schedule_id=1, title="Edited"),
            self.op("DELETE", schedule_id=2),
            self.op("CREATE", title="New", day_no=1),
            self.op("MOVE_DAY", schedule_id=1, day_no=2),
            self.op("DUPLICATE", schedule_id=1)
        )
        self.assertTrue(result.success)
        self.assertEqual(len(result.executed_operations), 5)
        writes = [call[0] for call in self.service.mock_calls if call[0] in {
            "create_schedule", "update_schedule", "delete_schedule",
            "move_schedule_day", "duplicate_schedule"
        }]
        self.assertEqual(writes, ["update_schedule", "delete_schedule", "create_schedule", "move_schedule_day", "duplicate_schedule"])
        self.assertEqual(len(self.commits), 1)
        self.assertEqual(self.rollbacks, [])
        rows = self.snapshot()
        self.assertEqual(len(rows), 3)
        self.assertEqual(rows[0][1:6], ("Edited", 2, 1, "Keep memo", "Keep content"))
        self.assertEqual(rows[0][6], datetime(2026, 9, 11, 11))
        self.assertEqual(rows[-1][1], "Edited (복사본)")
        self.assertEqual(self.preparation.mock_calls, [])
        self.assertEqual(self.expense.mock_calls, [])

    def test_consecutive_creates_append_and_flush(self):
        result = self.execute(self.op("CREATE", title="A", day_no=1), self.op("CREATE", title="B", day_no=1))
        self.assertTrue(result.success)
        self.assertEqual([row[3] for row in self.snapshot()], [1, 2, 3, 4])
        request = self.service.create_schedule.call_args.args[1]
        self.assertEqual(request.category, "TRANSPORT")
        self.assertEqual(len(self.commits), 1)

    def test_partial_update_preserves_fields_after_move(self):
        result = self.execute(self.op("MOVE_DAY", schedule_id=1, day_no=3), self.op("UPDATE", schedule_id=1, title="After move", memo=None))
        self.assertTrue(result.success)
        row = self.snapshot()[0]
        self.assertEqual(row[2], 3)
        self.assertIsNone(row[4])
        self.assertEqual(row[5], "Keep content")

    def test_middle_failure_rolls_back_updates_deletes_and_creates(self):
        before = self.snapshot()
        self.service.move_schedule_day.side_effect = RuntimeError("SECRET must not appear in logs")
        with self.assertLogs("app.services.ai.proposal_executor", level="INFO") as logs:
            result = self.execute(
                self.op("UPDATE", schedule_id=1, title="Must rollback"),
                self.op("DELETE", schedule_id=2),
                self.op("CREATE", title="Must disappear", day_no=1),
                self.op("MOVE_DAY", schedule_id=1, day_no=2),
                self.op("DUPLICATE", schedule_id=1)
            )
        self.assertFalse(result.success)
        self.assertEqual(result.failed_operation, 4)
        self.assertEqual(result.executed_operations, [])
        self.assertEqual(self.snapshot(), before)
        self.assertEqual(self.commits, [])
        self.assertEqual(len(self.rollbacks), 1)
        self.service.duplicate_schedule.assert_not_called()
        self.assertNotIn("SECRET", " ".join(logs.output))
        self.assertNotIn("Must rollback", " ".join(logs.output))
        self.assertFalse(self.db.in_transaction())

    def test_commit_failure_rolls_back_everything(self):
        before = self.snapshot()
        def fail_commit(session):
            raise RuntimeError("Injected commit failure")
        event.listen(self.db, "before_commit", fail_commit)
        result = self.execute(
            self.op("UPDATE", schedule_id=1, title="Never committed"),
            self.op("DELETE", schedule_id=2),
            self.op("CREATE", title="Never persisted", day_no=1),
            self.op("MOVE_DAY", schedule_id=1, day_no=2),
            self.op("DUPLICATE", schedule_id=1)
        )
        self.assertFalse(result.success)
        self.assertIsNone(result.failed_operation)
        self.assertEqual(result.executed_operations, [])
        self.assertEqual(self.snapshot(), before)
        self.assertEqual(len(self.rollbacks), 1)

    def test_invalid_proposal_never_calls_crud(self):
        with self.assertRaises(ProposalExecutionNotAllowed):
            self.execute(self.op("DELETE", schedule_id=999))
        self.assertEqual(self.service.mock_calls, [])
        self.assertEqual(self.commits, [])
        self.assertFalse(self.db.in_transaction())

    def test_non_schedule_rejected(self):
        proposal = self.proposal(self.op("DELETE", schedule_id=1))
        proposal.proposal_type = "PREPARATION"
        with self.assertRaises(ProposalExecutionNotAllowed):
            self.executor.execute(self.db, proposal, trip_id=1)
        self.assertEqual(self.service.mock_calls, [])

    def test_warning_does_not_prevent_commit(self):
        result = self.execute(self.op("DUPLICATE", schedule_id=1))
        self.assertTrue(result.success)
        self.assertTrue(result.warnings)
        self.assertEqual(len(self.commits), 1)

    def test_caller_transaction_is_not_committed_or_rolled_back(self):
        self.db.begin()
        result = self.execute(self.op("DELETE", schedule_id=1))
        self.assertFalse(result.success)
        self.assertEqual(self.commits, [])
        self.assertEqual(self.rollbacks, [])
        self.assertTrue(self.db.in_transaction())
        self.assertEqual(self.service.mock_calls, [])
        self.db.rollback()

    def test_legacy_services_still_commit_without_outer_transaction(self):
        request = ScheduleCreate(trip_id=1, day_no=1, sort_order=3, category="FOOD", title="Standalone")
        created = self.service.create_schedule(self.db, request)
        updated = self.service.update_schedule(self.db, created.id, request.model_copy(update={"title": "Updated"}))
        self.assertEqual(updated.title, "Updated")
        self.service.move_schedule_day(self.db, created.id, ScheduleMoveDayRequest(day_no=2))
        duplicate = self.service.duplicate_schedule(self.db, created.id)
        self.assertTrue(self.service.delete_schedule(self.db, duplicate.id))
        self.assertEqual(len(self.commits), 5)
        self.assertEqual(self.rollbacks, [])

    def test_transaction_marker_is_cleaned_after_failure(self):
        with self.assertRaises(RuntimeError):
            with transaction_service.atomic(self.db):
                raise RuntimeError("Fail")
        request = ScheduleCreate(trip_id=1, day_no=1, sort_order=3, category="FOOD", title="Standalone")
        self.service.create_schedule(self.db, request)
        self.assertEqual(len(self.commits), 1)


if __name__ == "__main__":
    unittest.main()
