from datetime import datetime

from sqlalchemy import Column, Date, DateTime, Integer, String

from app.db.database import Base


class Trip(Base):
    __tablename__ = "trip"

    id = Column(Integer, primary_key=True, index=True)

    title = Column(String(100), nullable=False)

    description = Column(String(500))

    start_date = Column(Date)

    end_date = Column(Date)

    owner = Column(String(50))

    created_at = Column(DateTime, default=datetime.utcnow)

    updated_at = Column(DateTime, default=datetime.utcnow)