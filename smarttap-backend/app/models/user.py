from sqlalchemy import Column, Integer, String, Boolean, DateTime
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    full_name = Column(String(150))

    email = Column(String(200), unique=True)

    password = Column(String(255))

    role = Column(String(50), default="user")

    is_active = Column(Boolean, default=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # One User -> Many Companies
    companies = relationship("Company", back_populates="owner")
    notifications = relationship(
    "Notification",
    back_populates="user",
    cascade="all, delete-orphan")

    role = Column(
    String(50),
    default="Employee")

    profile = relationship(
    "Profile",
    back_populates="user",
    uselist=False)

    cards = relationship(
    "Card",
    back_populates="user"
)