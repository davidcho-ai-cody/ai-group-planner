from datetime import datetime
from pydantic import BaseModel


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