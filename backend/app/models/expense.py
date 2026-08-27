from sqlalchemy import (
    Column,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    Numeric,
    String,
    Text
)
from sqlalchemy.sql import func

from app.db.database import Base


class Expense(Base):

    __tablename__ = "expense"

    __table_args__ = (
        Index(
            "ix_expense_trip_date_sort_order",
            "trip_id",
            "expense_date",
            "sort_order"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    trip_id = Column(
        Integer,
        ForeignKey("trip.id"),
        nullable=False
    )

    schedule_id = Column(
        Integer,
        ForeignKey("schedule.id"),
        nullable=True
    )

    title = Column(String(100), nullable=False)

    amount = Column(Numeric(12, 2), nullable=False)

    payer = Column(String(50), nullable=False)

    category = Column(String(30), nullable=False)

    memo = Column(Text)

    expense_date = Column(Date, nullable=False)

    sort_order = Column(Integer, nullable=False)

    created_at = Column(
        DateTime,
        nullable=False,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime,
        nullable=False,
        server_default=func.now(),
        onupdate=func.now()
    )
