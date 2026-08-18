from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)

    # Foreign Keys
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True)
    appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=True)

    # Customer Details
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), nullable=True)
    phone = Column(String(20), nullable=True)
    company = Column(String(150), nullable=True)

    # Customer Information
    customer_type = Column(String(50), default="Individual")
    status = Column(String(50), default="Active")
    source = Column(String(100), default="SmartTap")

    notes = Column(Text, nullable=True)

    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # Relationships
    company_rel = relationship(
        "Company",
        back_populates="customers"
    )

    lead = relationship(
        "Lead"
    )

    appointment = relationship(
        "Appointment"
    )
    notes_list = relationship(
    "CustomerNote",
    back_populates="customer",
    cascade="all, delete-orphan"
    )
    followups = relationship(
    "FollowUp",
    back_populates="customer",
    cascade="all, delete-orphan"
    )
    documents = relationship(
    "Document",
    back_populates="customer",
    cascade="all, delete-orphan"
)