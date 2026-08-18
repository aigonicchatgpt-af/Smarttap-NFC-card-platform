from sqlalchemy import Column, Integer, String, Date, Time, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)

    # Foreign Keys
    card_id = Column(Integer, ForeignKey("cards.id"), nullable=False)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True)

    # Customer Details
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=True)
    phone = Column(String(20), nullable=True)

    # Appointment Details
    meeting_date = Column(Date, nullable=False)
    meeting_time = Column(Time, nullable=False)
    purpose = Column(String(255), nullable=True)

    # Status
    status = Column(String(50), default="Pending")

    # Created Time
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # ==========================
    # Relationships
    # ==========================

    # Appointment belongs to one Card
    card = relationship(
        "Card",
        back_populates="appointments"
    )

    # Appointment belongs to one Lead
    lead = relationship(
        "Lead",
        back_populates="appointments"
    )