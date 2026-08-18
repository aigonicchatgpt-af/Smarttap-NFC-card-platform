from sqlalchemy import (
    Column,
    Integer,
    String,
    Date,
    Time,
    DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class FollowUp(Base):
    __tablename__ = "follow_ups"

    id = Column(Integer, primary_key=True, index=True)

    customer_id = Column(
        Integer,
        ForeignKey("customers.id"),
        nullable=False
    )

    followup_date = Column(Date, nullable=False)
    followup_time = Column(Time, nullable=False)

    priority = Column(
        String(20),
        default="Medium"
    )

    status = Column(
        String(20),
        default="Pending"
    )

    assigned_to = Column(
        String(100),
        nullable=True
    )

    remarks = Column(
        String(500),
        nullable=True
    )

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    customer = relationship(
        "Customer",
        back_populates="followups"
    )