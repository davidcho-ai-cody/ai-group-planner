from datetime import date

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator
)

class TripWrite(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    description: str | None = Field(default=None, max_length=500)
    start_date: date
    end_date: date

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

    @model_validator(mode="after")
    def validate_date_range(self):
        if self.start_date > self.end_date:
            raise ValueError(
                "end_date must be on or after start_date."
            )

        return self


class TripCreate(TripWrite):
    pass


class TripUpdate(TripWrite):
    pass


class TripRead(BaseModel):
    id: int
    title: str
    description: str | None
    start_date: date
    end_date: date
    owner: str

    model_config = ConfigDict(from_attributes=True)
