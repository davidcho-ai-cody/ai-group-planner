from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.trip import (
    TripCreate,
    TripRead,
    TripUpdate
)
from app.services.trip_service import (
    TripDateRangeConflictError,
    TripNotFoundError,
    trip_service
)

router = APIRouter(
    prefix="/trips",
    tags=["Trips"]
)


@router.post(
    "",
    response_model=TripRead,
    status_code=status.HTTP_201_CREATED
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

@router.get("/{trip_id}", response_model=TripRead)
def get_trip(
    trip_id: int,
    db: Session = Depends(get_db)
):
    trip = trip_service.get_trip(db, trip_id)

    if trip is None:
        raise HTTPException(
            status_code=404,
            detail="Trip not found."
        )

    return trip


@router.put("/{trip_id}", response_model=TripRead)
def update_trip(
    trip_id: int,
    request: TripUpdate,
    db: Session = Depends(get_db)
):
    try:
        return trip_service.update_trip(
            db,
            trip_id,
            request
        )

    except TripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except TripDateRangeConflictError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        ) from error


@router.delete(
    "/{trip_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    response_class=Response
)
def delete_trip(
    trip_id: int,
    db: Session = Depends(get_db)
):
    try:
        trip_service.delete_trip(db, trip_id)

    except TripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    return Response(status_code=status.HTTP_204_NO_CONTENT)
