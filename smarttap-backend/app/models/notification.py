from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)

    # ==========================================
    # User
    # ==========================================
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    # ==========================================
    # Notification Details
    # ==========================================
    title = Column(
        String(150),
        nullable=False
    )

    message = Column(
        String(500),
        nullable=False
    )

    type = Column(
        String(50),
        default="Info"
    )

    is_read = Column(
        Boolean,
        default=False
    )

    # ==========================================
    # Timestamp
    # ==========================================
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    # ==========================================
    # Relationship
    # ==========================================
    user = relationship(
        "User",
        back_populates="notifications"
    )