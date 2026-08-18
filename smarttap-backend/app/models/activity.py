from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func

from app.core.database import Base


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)

    module = Column(String(100))
    action = Column(String(100))
    description = Column(String(255))
    performed_by = Column(String(100))

    created_at = Column(
        DateTime,
        server_default=func.now()
    )