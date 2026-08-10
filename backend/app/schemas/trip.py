from pydantic import BaseModel
from datetime import date


class TripCreate(BaseModel):
    title: str
    description: str
    start_date: date
    end_date: date


class TripResponse(BaseModel):
    trip_id: int
    message: str

class TripRead(BaseModel):
    id: int
    title: str
    description: str
    start_date: date
    end_date: date
    owner: str