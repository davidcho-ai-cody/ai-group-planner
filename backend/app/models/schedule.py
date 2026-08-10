from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    Boolean,
    ForeignKey
)

from sqlalchemy.sql import func

from app.db.database import Base


class Schedule(Base):

    __tablename__ = "schedule"

    id = Column(Integer, primary_key=True, index=True)

    trip_id = Column(
        Integer,
        ForeignKey("trip.id"),
        nullable=False
    )

    day_no = Column(Integer, nullable=False)

    sort_order = Column(Integer, nullable=False)

    category = Column(String(30), nullable=False)

    title = Column(String(100), nullable=False)

    content = Column(Text)

    location = Column(String(200))

    start_time = Column(DateTime)

    end_time = Column(DateTime)

    memo = Column(Text)

    is_completed = Column(
        Boolean,
        default=False
    )

    created_at = Column(
        DateTime,
        server_default=func.now()
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now()
    )