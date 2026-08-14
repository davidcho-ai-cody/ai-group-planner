from sqlalchemy.orm import Session

from app.models.schedule import Schedule
from app.schemas.schedule import (
    ScheduleCreate,
    ScheduleResponse
)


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