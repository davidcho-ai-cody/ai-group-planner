from typing import List

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.schedule import (
    ScheduleCreate,
    ScheduleReorderRequest,
    ScheduleResponse
)
from app.services.schedule_service import (
    ScheduleReorderError,
    TripNotFoundError,
    schedule_service
)

router = APIRouter(
    prefix="/schedules",
    tags=["Schedule"]
)


@router.post(
    "",
    response_model=ScheduleResponse
)
def create_schedule(
    request: ScheduleCreate,
    db: Session = Depends(get_db)
):
    return schedule_service.create_schedule(
        db,
        request
    )


@router.get(
    "/trip/{trip_id}",
    response_model=List[ScheduleResponse]
)
def get_schedules(
    trip_id: int,
    db: Session = Depends(get_db)
):
    return schedule_service.get_schedules(
        db,
        trip_id
    )


@router.put(
    "/trip/{trip_id}/reorder",
    response_model=List[ScheduleResponse]
)
def reorder_schedules(
    trip_id: int,
    request: ScheduleReorderRequest,
    db: Session = Depends(get_db)
):
    try:
        return schedule_service.reorder_schedules(
            db,
            trip_id,
            request
        )

    except TripNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except ScheduleReorderError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error


@router.delete(
    "/{schedule_id}"
)
def delete_schedule(

    schedule_id: int,

    db: Session = Depends(get_db)

):

    result = schedule_service.delete_schedule(

        db,

        schedule_id

    )

    if not result:

        raise HTTPException(

            status_code=404,

            detail="Schedule not found."

        )

    return {

        "message": "deleted"

    }

@router.put(
    "/{schedule_id}",
    response_model=ScheduleResponse
)
def update_schedule(

    schedule_id: int,

    request: ScheduleCreate,

    db: Session = Depends(get_db)

):

    schedule = schedule_service.update_schedule(

        db,

        schedule_id,

        request

    )

    if not schedule:

        raise HTTPException(

            status_code=404,

            detail="Schedule not found."

        )

    return schedule
