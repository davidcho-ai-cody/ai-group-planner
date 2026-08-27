from sqlalchemy.orm import Session

from app.models.schedule import Schedule
from app.models.trip import Trip
from app.schemas.schedule import (
    ScheduleCreate,
    ScheduleReorderRequest,
    ScheduleResponse
)


class TripNotFoundError(ValueError):
    pass


class ScheduleReorderError(ValueError):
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
        db.commit()
        db.refresh(schedule)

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

        try:
            for sort_order, schedule in enumerate(
                ordered_schedules,
                start=1
            ):
                schedule.sort_order = sort_order

            db.commit()

        except Exception:
            db.rollback()
            raise

        return [
            ScheduleResponse.model_validate(schedule)
            for schedule in ordered_schedules
        ]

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
        db.commit()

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

        db.commit()

        db.refresh(schedule)

        return ScheduleResponse.model_validate(schedule)


schedule_service = ScheduleService()
