from pydantic import BaseModel
from datetime import date
from pydantic import ConfigDict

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

    model_config = ConfigDict(from_attributes=True)