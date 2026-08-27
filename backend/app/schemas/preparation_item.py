from datetime import datetime
from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator
)


class PreparationType(str, Enum):
    TODO = "TODO"
    PACKING = "PACKING"


class PreparationItemWrite(BaseModel):
    type: PreparationType
    title: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        title = value.strip()

        if not title:
            raise ValueError("Title must not be blank.")

        return title

    @field_validator("description")
    @classmethod
    def normalize_description(cls, value: str | None) -> str | None:
        if value is None:
            return None

        description = value.strip()

        return description or None


class PreparationItemCreate(PreparationItemWrite):
    pass


class PreparationItemUpdate(PreparationItemWrite):
    pass


class PreparationCheckedUpdate(BaseModel):
    checked: bool


class PreparationReorderRequest(BaseModel):
    type: PreparationType
    item_ids: list[int] = Field(min_length=1)


class PreparationItemResponse(BaseModel):
    id: int
    trip_id: int
    type: PreparationType
    title: str
    description: str | None
    checked: bool
    sort_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
