from datetime import datetime

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.expense import Expense
from app.models.preparation_item import PreparationItem
from app.models.schedule import Schedule
from app.models.trip import Trip
from app.schemas.trip import (
    TripCreate,
    TripRead,
    TripUpdate
)


class TripNotFoundError(ValueError):
    pass


class TripDateRangeConflictError(ValueError):
    pass


class TripService:

    def create_trip(
        self,
        db: Session,
        request: TripCreate
    ) -> TripRead:

        trip = Trip(
            title=request.title,
            description=request.description,
            start_date=request.start_date,
            end_date=request.end_date,
            owner="David"
        )

        db.add(trip)

        try:
            db.commit()
            db.refresh(trip)

        except Exception:
            db.rollback()
            raise

        return TripRead.model_validate(trip)

    def get_trips(
        self,
        db: Session
    ):
        return db.query(Trip).order_by(Trip.id).all()

    def get_trip(
        self,
        db: Session,
        trip_id: int
    ):
        trip = (
            db.query(Trip)
            .filter(Trip.id == trip_id)
            .first()
        )

        return trip

    def update_trip(
        self,
        db: Session,
        trip_id: int,
        request: TripUpdate
    ) -> TripRead:
        trip = self.get_trip(db, trip_id)

        if not trip:
            raise TripNotFoundError("Trip not found.")

        new_total_days = (
            request.end_date - request.start_date
        ).days + 1

        max_schedule_day = (
            db.query(func.max(Schedule.day_no))
            .filter(Schedule.trip_id == trip_id)
            .scalar()
        )

        if (
            max_schedule_day is not None and
            max_schedule_day > new_total_days
        ):
            raise TripDateRangeConflictError(
                "Schedules exist outside the new trip date range."
            )

        trip.title = request.title
        trip.description = request.description
        trip.start_date = request.start_date
        trip.end_date = request.end_date
        trip.updated_at = datetime.utcnow()

        try:
            db.commit()
            db.refresh(trip)

        except Exception:
            db.rollback()
            raise

        return TripRead.model_validate(trip)

    def delete_trip(
        self,
        db: Session,
        trip_id: int
    ) -> None:
        trip = self.get_trip(db, trip_id)

        if not trip:
            raise TripNotFoundError("Trip not found.")

        try:
            (
                db.query(Schedule)
                .filter(Schedule.trip_id == trip_id)
                .delete(synchronize_session=False)
            )

            (
                db.query(PreparationItem)
                .filter(PreparationItem.trip_id == trip_id)
                .delete(synchronize_session=False)
            )

            (
                db.query(Expense)
                .filter(Expense.trip_id == trip_id)
                .delete(synchronize_session=False)
            )

            db.delete(trip)
            db.commit()

        except Exception:
            db.rollback()
            raise

trip_service = TripService()
