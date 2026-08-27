from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    false
)
from sqlalchemy.sql import func

from app.db.database import Base


class PreparationItem(Base):

    __tablename__ = "preparation_item"

    __table_args__ = (
        Index(
            "ix_preparation_item_trip_type_sort_order",
            "trip_id",
            "type",
            "sort_order"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    trip_id = Column(
        Integer,
        ForeignKey("trip.id"),
        nullable=False
    )

    type = Column(String(30), nullable=False)

    title = Column(String(100), nullable=False)

    description = Column(Text)

    checked = Column(
        Boolean,
        nullable=False,
        default=False,
        server_default=false()
    )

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
