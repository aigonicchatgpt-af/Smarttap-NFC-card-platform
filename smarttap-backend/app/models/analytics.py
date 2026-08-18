from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Analytics(Base):
    __tablename__ = "analytics"

    id = Column(Integer, primary_key=True, index=True)

    card_id = Column(Integer, ForeignKey("cards.id"), nullable=False)

    event_type = Column(String(50), nullable=False)

    visitor_ip = Column(String(100), nullable=True)

    device = Column(String(100), nullable=True)

    browser = Column(String(100), nullable=True)

    os = Column(String(100), nullable=True)

    country = Column(String(100), nullable=True)

    city = Column(String(100), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    card = relationship("Card")