from sqlalchemy.orm import Session

from app.models.trip import Trip
from app.schemas.trip import TripCreate, TripResponse


class TripService:

    def create_trip(
        self,
        db: Session,
        request: TripCreate
    ) -> TripResponse:

        trip = Trip(
            title=request.title,
            description=request.description,
            start_date=request.start_date,
            end_date=request.end_date,
            owner="David"
        )

        db.add(trip)
        db.commit()
        db.refresh(trip)

        return TripResponse(
            trip_id=trip.id,
            message="Trip created successfully."
        )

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

trip_service = TripService()