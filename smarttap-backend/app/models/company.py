from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.core.database import Base


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)

    company_name = Column(String(150), nullable=False)

    email = Column(String(150))

    phone = Column(String(20))

    website = Column(String(150))

    address = Column(String(255))

    logo = Column(String(255))

    owner_id = Column(Integer, ForeignKey("users.id"))

    # Many Companies -> One User
    owner = relationship("User", back_populates="companies")
    customers = relationship(
    "Customer",
    back_populates="company_rel",
    cascade="all, delete-orphan")

    profiles = relationship(
    "Profile",
    back_populates="company"
)
    cards = relationship(
    "Card",
    back_populates="company"
)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        onupdate=func.now()
    )