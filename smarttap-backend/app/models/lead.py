from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Lead(Base):
    __tablename__ = "leads"

    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)

    # ==========================================
    # Foreign Key
    # ==========================================
    card_id = Column(
        Integer,
        ForeignKey("cards.id"),
        nullable=False
    )

    # ==========================================
    # Lead Information
    # ==========================================
    full_name = Column(String(150), nullable=False)

    email = Column(
        String(150),
        nullable=True
    )

    phone = Column(
        String(20),
        nullable=True
    )

    company = Column(
        String(150),
        nullable=True
    )

    message = Column(
        Text,
        nullable=True
    )

    # ==========================================
    # Lead Source
    # ==========================================
    source = Column(
        String(100),
        default="SmartTap"
    )

    # ==========================================
    # Lead Priority
    # ==========================================
    priority = Column(
        String(50),
        default="Medium"
    )

    # ==========================================
    # Assigned Employee
    # ==========================================
    assigned_to = Column(
        String(100),
        nullable=True
    )

    # ==========================================
    # Expected Deal Value
    # ==========================================
    expected_value = Column(
        String(100),
        nullable=True
    )

    # ==========================================
    # Lead Status
    # ==========================================
    status = Column(
        String(50),
        default="New"
    )

    # ==========================================
    # Created Time
    # ==========================================
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # ==========================================
    # Updated Time
    # ==========================================
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # ==========================================
    # Relationships
    # ==========================================

    # One Lead belongs to one Card
    card = relationship(
        "Card",
        back_populates="leads"
    )

    # One Lead can have many Appointments
    appointments = relationship(
        "Appointment",
        back_populates="lead",
        cascade="all, delete-orphan"
    )