from fastapi import APIRouter

from app.schemas.trip import TripCreate, TripResponse
from app.services.trip_service import trip_service

from fastapi import Depends
from sqlalchemy.orm import Session
from app.db.database import get_db

from app.schemas.trip import TripRead

router = APIRouter(
    prefix="/trips",
    tags=["Trips"]
)


@router.post(
    "",
    response_model=TripResponse
)
def create_trip(
    request: TripCreate,
    db: Session = Depends(get_db)
):

    return trip_service.create_trip(db, request)

@router.get("", response_model=list[TripRead])
def get_trips(
    db: Session = Depends(get_db)
):
    return trip_service.get_trips(db)