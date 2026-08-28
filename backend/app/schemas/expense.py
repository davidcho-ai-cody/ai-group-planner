from datetime import date, datetime
from decimal import Decimal
from enum import Enum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator
)


class ExpenseCategory(str, Enum):
    FOOD = "FOOD"
    CAFE = "CAFE"
    TRANSPORT = "TRANSPORT"
    HOTEL = "HOTEL"
    FLIGHT = "FLIGHT"
    SHOPPING = "SHOPPING"
    TOUR = "TOUR"
    ACTIVITY = "ACTIVITY"
    ETC = "ETC"


class ExpenseWrite(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    amount: Decimal = Field(gt=0, max_digits=12, decimal_places=2)
    payer: str = Field(min_length=1, max_length=50)
    category: ExpenseCategory
    memo: str | None = Field(default=None, max_length=500)
    expense_date: date
    schedule_id: int | None = None

    @field_validator("title", "payer")
    @classmethod
    def validate_required_text(cls, value: str) -> str:
        text = value.strip()

        if not text:
            raise ValueError("Value must not be blank.")

        return text

    @field_validator("memo")
    @classmethod
    def normalize_memo(cls, value: str | None) -> str | None:
        if value is None:
            return None

        memo = value.strip()

        return memo or None


class ExpenseCreate(ExpenseWrite):
    pass


class ExpenseUpdate(ExpenseWrite):
    pass


class ExpenseReorderRequest(BaseModel):
    expense_date: date
    expense_ids: list[int] = Field(min_length=1)


class ExpenseMoveDayRequest(BaseModel):
    day_no: int


class ExpenseResponse(BaseModel):
    id: int
    trip_id: int
    schedule_id: int | None
    title: str
    amount: Decimal
    payer: str
    category: ExpenseCategory
    memo: str | None
    expense_date: date
    sort_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
