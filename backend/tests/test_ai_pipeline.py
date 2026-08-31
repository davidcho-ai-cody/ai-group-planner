"""Raw Mock JSON -> real Parser/Validator/Executor/Transaction/Service/SQLite.

No provider calls or mocked domain implementations. Only the rollback test
injects a failure at the SQL boundary. Each test owns a temporary SQLite file.
"""

import json
from datetime import date, datetime
from types import SimpleNamespace

import pytest
from sqlalchemy import create_engine, event, select
from sqlalchemy.engine import URL
from sqlalchemy.orm import Session

from app.db.database import Base
from app.models.schedule import Schedule
from app.models.trip import Trip
from app.services.ai.prompt_parser import PromptParser, ProposalParseError
from app.services.ai.proposal_executor import ServiceProposalExecutor, ProposalExecutionNotAllowed
from app.services.expense_service import ExpenseService
from app.services.preparation_service import PreparationService
from app.services.schedule_service import ScheduleService


def operation(kind, **changes):
    return {"operation_type": kind, "target": "SCHEDULE", "changes": changes}


@pytest.fixture
def pipeline(tmp_path):
    engine = create_engine(URL.create("sqlite", database=str(tmp_path / "pipeline.sqlite")))

    @event.listens_for(engine, "connect")
    def enable_foreign_keys(connection, record):
        connection.execute("PRAGMA foreign_keys=ON")

    try:
        Base.metadata.create_all(engine)
        with Session(engine) as db:
            db.add_all([Trip(id=i, title=f"Trip {i}", start_date=date(2026, 9, 10),
                             end_date=date(2026, 9, 12)) for i in (1, 2)])
            db.flush()
            for item_id, trip_id, day_no, order, hour in [
                (1, 1, 1, 1, 10), (2, 1, 1, 2, 12),
                (3, 1, 2, 5, 10), (4, 2, 1, 1, 10)
            ]:
                db.add(Schedule(
                    id=item_id, trip_id=trip_id, day_no=day_no, sort_order=order,
                    title=f"Schedule {item_id}", category="FOOD", content="Keep content",
                    location="Keep location", memo="Keep memo", is_completed=False,
                    start_time=datetime(2026, 9, 9 + day_no, hour),
                    end_time=datetime(2026, 9, 9 + day_no, hour + 1)
                ))
            db.commit()

        trace = SimpleNamespace(writes=[], commits=[], rollbacks=[])

        @event.listens_for(engine, "before_cursor_execute")
        def record_write(connection, cursor, statement, parameters, context, executemany):
            verb = statement.lstrip().split()[0].upper()
            if verb in {"INSERT", "UPDATE", "DELETE"}:
                trace.writes.append(verb)

        executor = ServiceProposalExecutor(ScheduleService(), PreparationService(), ExpenseService())
        parser = PromptParser()

        def run_raw(raw):
            proposal = parser.parse(raw)
            # Validator runs inside Executor's real transaction, before any writes.
            with Session(engine, autoflush=False) as db:
                event.listen(db, "after_commit", lambda session: trace.commits.append(True))
                event.listen(db, "after_rollback", lambda session: trace.rollbacks.append(True))
                return executor.execute(db, proposal, trip_id=1)

        def run(*operations):
            return run_raw(json.dumps({"proposal_type": "SCHEDULE", "summary": "Mock approved proposal",
                                       "operations": list(operations)}, ensure_ascii=False))

        def snapshot():
            # Fresh Session: verify persisted rows, never the executor identity map.
            with Session(engine) as db:
                return {row.id: {column.name: getattr(row, column.name)
                                 for column in Schedule.__table__.columns}
                        for row in db.scalars(select(Schedule).order_by(Schedule.id))}

        yield SimpleNamespace(engine=engine, run=run, run_raw=run_raw, snapshot=snapshot, trace=trace)
    finally:
        engine.dispose()


def assert_success(pipeline, result, kinds, warnings=False):
    assert result.success is True
    assert result.failed_operation is None
    assert result.error is None
    assert [item.operation_type.value for item in result.executed_operations] == kinds
    assert [item.index for item in result.executed_operations] == list(range(1, len(kinds) + 1))
    assert all(item.schedule_id > 0 for item in result.executed_operations)
    assert bool(result.warnings) is warnings
    assert pipeline.trace.commits == [True]
    assert pipeline.trace.rollbacks == []
    assert result.model_dump(mode="json")["success"] is True


def test_case_01_update_title_and_times(pipeline):
    before = pipeline.snapshot()
    result = pipeline.run(operation("UPDATE", schedule_id=1, title="New title",
                                    start_time="2026-09-10T14:00:00", end_time="2026-09-10T15:00:00"))
    assert_success(pipeline, result, ["UPDATE"])
    assert result.executed_operations[0].schedule_id == 1
    after = pipeline.snapshot()
    assert after[1]["title"] == "New title"
    assert after[1]["start_time"] == datetime(2026, 9, 10, 14)
    assert after[1]["end_time"] == datetime(2026, 9, 10, 15)
    for field in ("trip_id", "day_no", "sort_order", "category", "memo", "content", "location"):
        assert after[1][field] == before[1][field]
    assert after[2] == before[2]
    assert after[4] == before[4]


def test_case_02_create_appends_to_target_day(pipeline):
    result = pipeline.run(operation("CREATE", title="New schedule", day_no=2, category="TOUR"))
    assert_success(pipeline, result, ["CREATE"])
    row = pipeline.snapshot()[result.executed_operations[0].schedule_id]
    assert (row["title"], row["trip_id"], row["day_no"], row["sort_order"]) == ("New schedule", 1, 2, 6)
    assert row["category"] == "TOUR"
    assert len(pipeline.snapshot()) == 5


def test_case_03_delete(pipeline):
    before = pipeline.snapshot()
    result = pipeline.run(operation("DELETE", schedule_id=2))
    assert_success(pipeline, result, ["DELETE"])
    assert result.executed_operations[0].schedule_id == 2
    assert pipeline.snapshot() == {key: row for key, row in before.items() if key != 2}


def test_case_04_move_day_replaces_dates_and_appends(pipeline):
    result = pipeline.run(operation("MOVE_DAY", schedule_id=1, day_no=2))
    assert_success(pipeline, result, ["MOVE_DAY"], warnings=True)
    row = pipeline.snapshot()[1]
    assert (row["day_no"], row["sort_order"]) == (2, 6)
    assert row["start_time"] == datetime(2026, 9, 11, 10)
    assert row["end_time"] == datetime(2026, 9, 11, 11)
    assert pipeline.snapshot()[3]["sort_order"] == 5


def test_case_05_duplicate_preserves_fields(pipeline):
    source = pipeline.snapshot()[1]
    result = pipeline.run(operation("DUPLICATE", schedule_id=1))
    assert_success(pipeline, result, ["DUPLICATE"], warnings=True)
    duplicate_id = result.executed_operations[0].schedule_id
    assert duplicate_id != 1
    row = pipeline.snapshot()[duplicate_id]
    assert row["title"] == "Schedule 1 (복사본)"
    assert row["sort_order"] == 3
    for field in ("trip_id", "day_no", "category", "content", "location", "memo", "start_time", "end_time"):
        assert row[field] == source[field]
    assert pipeline.snapshot()[1] == source


def mixed_operations():
    return [operation("UPDATE", schedule_id=1, title="Edited"),
            operation("DELETE", schedule_id=2),
            operation("CREATE", title="Created", day_no=1),
            operation("MOVE_DAY", schedule_id=1, day_no=3)]


def test_case_06_mixed_proposal_commits_once(pipeline):
    result = pipeline.run(*mixed_operations())
    assert_success(pipeline, result, ["UPDATE", "DELETE", "CREATE", "MOVE_DAY"])
    rows = pipeline.snapshot()
    assert 2 not in rows
    assert rows[1]["title"] == "Edited"
    assert (rows[1]["day_no"], rows[1]["sort_order"]) == (3, 1)
    assert rows[1]["start_time"] == datetime(2026, 9, 12, 10)
    created = rows[result.executed_operations[2].schedule_id]
    assert (created["title"], created["day_no"], created["sort_order"]) == ("Created", 1, 2)
    assert pipeline.trace.writes == ["UPDATE", "DELETE", "INSERT", "UPDATE"]


def test_case_07_middle_failure_restores_full_database(pipeline):
    before = pipeline.snapshot()

    def fail_insert(connection, cursor, statement, parameters, context, executemany):
        if statement.lstrip().upper().startswith("INSERT INTO SCHEDULE"):
            raise RuntimeError("Injected SQL failure")

    event.listen(pipeline.engine, "before_cursor_execute", fail_insert)
    try:
        result = pipeline.run(*mixed_operations())
    finally:
        event.remove(pipeline.engine, "before_cursor_execute", fail_insert)
    assert result.success is False
    assert result.executed_operations == []
    assert result.failed_operation == 3
    assert result.warnings == []
    assert result.error
    assert pipeline.trace.commits == []
    assert pipeline.trace.rollbacks == [True]
    assert pipeline.trace.writes == ["UPDATE", "DELETE", "INSERT"]
    assert pipeline.snapshot() == before


def test_case_08_invalid_id_blocks_all_crud(pipeline):
    before = pipeline.snapshot()
    with pytest.raises(ProposalExecutionNotAllowed, match="Schedule not found"):
        # Even a valid first operation must not run if a later one is invalid.
        pipeline.run(operation("UPDATE", schedule_id=1, title="Must not run"),
                     operation("DELETE", schedule_id=999))
    assert pipeline.trace.writes == []
    assert pipeline.trace.commits == []
    assert pipeline.trace.rollbacks == [True]
    assert pipeline.snapshot() == before


def test_case_09_warning_allows_execution(pipeline):
    result = pipeline.run(operation("UPDATE", schedule_id=1,
                                    start_time="2026-09-10T12:15:00", end_time="2026-09-10T12:45:00"))
    assert_success(pipeline, result, ["UPDATE"], warnings=True)
    assert any("Time conflict" in warning for warning in result.warnings)
    assert pipeline.snapshot()[1]["start_time"] == datetime(2026, 9, 10, 12, 15)


def test_case_10_order_is_observable_in_copied_values(pipeline):
    result = pipeline.run(operation("UPDATE", schedule_id=1, title="Intermediate"),
                          operation("DUPLICATE", schedule_id=1),
                          operation("UPDATE", schedule_id=1, title="Final"))
    assert_success(pipeline, result, ["UPDATE", "DUPLICATE", "UPDATE"], warnings=True)
    rows = pipeline.snapshot()
    assert rows[1]["title"] == "Final"
    assert rows[result.executed_operations[1].schedule_id]["title"] == "Intermediate (복사본)"
    assert pipeline.trace.writes == ["UPDATE", "INSERT", "UPDATE"]


@pytest.mark.parametrize("raw", ["not JSON", json.dumps({"proposal_type": "SCHEDULE", "summary": "Bad", "operations": []})])
def test_parser_failure_never_reaches_database(pipeline, raw):
    before = pipeline.snapshot()
    with pytest.raises(ProposalParseError):
        pipeline.run_raw(raw)
    assert pipeline.trace.writes == []
    assert pipeline.trace.commits == []
    assert pipeline.trace.rollbacks == []
    assert pipeline.snapshot() == before
