from fastapi import APIRouter

from app.schemas.trip import TripCreate, TripResponse
from app.services.trip_service import trip_service

from fastapi import Depends
from sqlalchemy.orm import Session
from app.db.database import get_db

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