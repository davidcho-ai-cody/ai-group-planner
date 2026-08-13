from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.schemas.schedule import (
    ScheduleCreate,
    ScheduleResponse
)
from app.services.schedule_service import schedule_service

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