from fastapi import APIRouter

from app.schemas.trip import TripCreate, TripResponse
from app.services.trip_service import trip_service

router = APIRouter(
    prefix="/trips",
    tags=["Trips"]
)


@router.post(
    "",
    response_model=TripResponse
)
def create_trip(request: TripCreate):

    return trip_service.create_trip(request)