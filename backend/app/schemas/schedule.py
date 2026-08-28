from datetime import datetime
from pydantic import BaseModel, Field


class ScheduleCreate(BaseModel):

    trip_id: int
    day_no: int
    sort_order: int

    category: str

    title: str

    content: str | None = None

    location: str | None = None

    start_time: datetime | None = None

    end_time: datetime | None = None

    memo: str | None = None


class ScheduleReorderRequest(BaseModel):

    day_no: int = Field(ge=1)
    schedule_ids: list[int] = Field(min_length=1)


class ScheduleMoveDayRequest(BaseModel):

    day_no: int


class ScheduleResponse(BaseModel):

    id: int

    trip_id: int

    day_no: int

    sort_order: int

    category: str

    title: str

    content: str | None = None

    location: str | None = None

    start_time: datetime | None = None

    end_time: datetime | None = None

    memo: str | None = None

    is_completed: bool

    class Config:
        from_attributes = True
