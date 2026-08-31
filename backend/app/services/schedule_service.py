from datetime import datetime, timedelta

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.schedule import Schedule
from app.models.trip import Trip
from app.services.transaction_service import transaction_service
from app.schemas.schedule import (
    ScheduleCreate,
    ScheduleMoveDayRequest,
    ScheduleReorderRequest,
    ScheduleResponse
)


class TripNotFoundError(ValueError):
    pass


class ScheduleReorderError(ValueError):
    pass


class ScheduleNotFoundError(ValueError):
    pass


class ScheduleDayRangeError(ValueError):
    pass


class ScheduleService:

    def create_schedule(
        self,
        db: Session,
        request: ScheduleCreate
    ) -> ScheduleResponse:

        schedule = Schedule(
            trip_id=request.trip_id,
            day_no=request.day_no,
            sort_order=request.sort_order,
            category=request.category,
            title=request.title,
            content=request.content,
            location=request.location,
            start_time=request.start_time,
            end_time=request.end_time,
            memo=request.memo
        )

        db.add(schedule)
        transaction_service.finish_write(db, schedule)

        return ScheduleResponse.model_validate(schedule)


    def get_schedules(
        self,
        db: Session,
        trip_id: int
    ):

        return (
            db.query(Schedule)
            .filter(Schedule.trip_id == trip_id)
            .order_by(
                Schedule.day_no,
                Schedule.sort_order
            )
            .all()
        )

    def reorder_schedules(
        self,
        db: Session,
        trip_id: int,
        request: ScheduleReorderRequest
    ) -> list[ScheduleResponse]:

        trip = (
            db.query(Trip)
            .filter(Trip.id == trip_id)
            .first()
        )

        if not trip:
            raise TripNotFoundError("Trip not found.")

        if trip.start_date and trip.end_date:
            total_days = (trip.end_date - trip.start_date).days + 1

            if request.day_no > total_days:
                raise ScheduleReorderError(
                    "day_no is outside the trip date range."
                )

        requested_ids = request.schedule_ids

        if len(requested_ids) != len(set(requested_ids)):
            raise ScheduleReorderError(
                "schedule_ids must not contain duplicates."
            )

        day_schedules = (
            db.query(Schedule)
            .filter(
                Schedule.trip_id == trip_id,
                Schedule.day_no == request.day_no
            )
            .all()
        )

        schedules_by_id = {
            schedule.id: schedule
            for schedule in day_schedules
        }

        if set(requested_ids) != set(schedules_by_id):
            raise ScheduleReorderError(
                "schedule_ids must include every schedule for the day."
            )

        ordered_schedules = [
            schedules_by_id[schedule_id]
            for schedule_id in requested_ids
        ]

        for sort_order, schedule in enumerate(ordered_schedules, start=1):
            schedule.sort_order = sort_order
        transaction_service.finish_write(db)

        return [
            ScheduleResponse.model_validate(schedule)
            for schedule in ordered_schedules
        ]

    def duplicate_schedule(
        self,
        db: Session,
        schedule_id: int
    ) -> ScheduleResponse:
        source = self._get_schedule_or_raise(db, schedule_id)
        self._get_trip_or_raise(db, source.trip_id)

        title_suffix = " (복사본)"
        duplicate = Schedule(
            trip_id=source.trip_id,
            day_no=source.day_no,
            sort_order=self._get_next_sort_order(
                db,
                source.trip_id,
                source.day_no
            ),
            category=source.category,
            title=f"{source.title[:100 - len(title_suffix)]}{title_suffix}",
            content=source.content,
            location=source.location,
            start_time=source.start_time,
            end_time=source.end_time,
            memo=source.memo,
            is_completed=False
        )
        db.add(duplicate)

        transaction_service.finish_write(db, duplicate)

        return ScheduleResponse.model_validate(duplicate)

    def move_schedule_day(
        self,
        db: Session,
        schedule_id: int,
        request: ScheduleMoveDayRequest
    ) -> ScheduleResponse:
        schedule = self._get_schedule_or_raise(db, schedule_id)
        trip = self._get_trip_or_raise(db, schedule.trip_id)
        self._validate_day_in_trip(trip, request.day_no)

        if schedule.day_no == request.day_no:
            return ScheduleResponse.model_validate(schedule)

        target_date = trip.start_date + timedelta(days=request.day_no - 1)
        schedule.day_no = request.day_no
        schedule.sort_order = self._get_next_sort_order(
            db,
            schedule.trip_id,
            request.day_no
        )
        schedule.start_time = self._replace_date(
            schedule.start_time,
            target_date
        )
        schedule.end_time = self._replace_date(
            schedule.end_time,
            target_date
        )

        transaction_service.finish_write(db, schedule)

        return ScheduleResponse.model_validate(schedule)

    def delete_schedule(
        self,
        db: Session,
        schedule_id: int
    ):

        schedule = (
            db.query(Schedule)
            .filter(
                Schedule.id == schedule_id
            )
            .first()
        )

        if not schedule:
            return False

        db.delete(schedule)
        transaction_service.finish_write(db)

        return True

    def update_schedule(

        self,

        db: Session,

        schedule_id: int,

        request: ScheduleCreate

    ):

        schedule = (

            db.query(Schedule)

            .filter(

                Schedule.id == schedule_id

            )

            .first()

        )

        if not schedule:

            return None

        schedule.day_no = request.day_no
        schedule.sort_order = request.sort_order
        schedule.category = request.category
        schedule.title = request.title
        schedule.content = request.content
        schedule.location = request.location
        schedule.start_time = request.start_time
        schedule.end_time = request.end_time
        schedule.memo = request.memo

        transaction_service.finish_write(db, schedule)

        return ScheduleResponse.model_validate(schedule)

    def get_schedule(self, db: Session, schedule_id: int) -> ScheduleResponse:
        return ScheduleResponse.model_validate(self._get_schedule_or_raise(db, schedule_id))

    def get_next_sort_order(self, db: Session, trip_id: int, day_no: int) -> int:
        return self._get_next_sort_order(db, trip_id, day_no)

    def _get_schedule_or_raise(
        self,
        db: Session,
        schedule_id: int
    ) -> Schedule:
        schedule = (
            db.query(Schedule)
            .filter(Schedule.id == schedule_id)
            .first()
        )

        if not schedule:
            raise ScheduleNotFoundError("Schedule not found.")

        return schedule

    def _get_trip_or_raise(
        self,
        db: Session,
        trip_id: int
    ) -> Trip:
        trip = (
            db.query(Trip)
            .filter(Trip.id == trip_id)
            .first()
        )

        if not trip:
            raise TripNotFoundError("Trip not found.")

        return trip

    def _validate_day_in_trip(
        self,
        trip: Trip,
        day_no: int
    ) -> None:
        if not trip.start_date or not trip.end_date:
            raise ScheduleDayRangeError(
                "Trip dates are required to move a schedule."
            )

        total_days = (trip.end_date - trip.start_date).days + 1

        if day_no < 1 or day_no > total_days:
            raise ScheduleDayRangeError(
                "day_no is outside the trip date range."
            )

    def _get_next_sort_order(
        self,
        db: Session,
        trip_id: int,
        day_no: int
    ) -> int:
        max_sort_order = (
            db.query(func.max(Schedule.sort_order))
            .filter(
                Schedule.trip_id == trip_id,
                Schedule.day_no == day_no
            )
            .scalar()
        )

        return (max_sort_order or 0) + 1

    def _replace_date(
        self,
        value: datetime | None,
        target_date
    ) -> datetime | None:
        if value is None:
            return None

        return datetime.combine(target_date, value.timetz())


schedule_service = ScheduleService()
