from sqlalchemy import (
    Column,
    Integer,
    String,
    Boolean,
    ForeignKey,
    DateTime
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Card(Base):
    __tablename__ = "cards"

    # ==========================================
    # Primary Key
    # ==========================================
    id = Column(Integer, primary_key=True, index=True)

    # ==========================================
    # Foreign Keys
    # ==========================================
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    company_id = Column(
        Integer,
        ForeignKey("companies.id"),
        nullable=False
    )

    profile_id = Column(
        Integer,
        ForeignKey("profiles.id"),
        nullable=False
    )

    # ==========================================
    # Card Details
    # ==========================================
    card_name = Column(
        String(100),
        nullable=False
    )

    slug = Column(
        String(100),
        unique=True,
        nullable=False
    )

    theme = Column(
        String(50),
        default="default"
    )

    primary_color = Column(
        String(20),
        default="#0193A9"
    )

    secondary_color = Column(
        String(20),
        default="#E29C21"
    )

    # ==========================================
    # Card Settings
    # ==========================================
    is_active = Column(
        Boolean,
        default=True
    )

    is_public = Column(
        Boolean,
        default=True
    )

    # ==========================================
    # Statistics
    # ==========================================
    total_views = Column(
        Integer,
        default=0
    )

    total_taps = Column(
        Integer,
        default=0
    )

    total_shares = Column(
        Integer,
        default=0
    )

    # ==========================================
    # Timestamp
    # ==========================================
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    # ==========================================
    # Relationships
    # ==========================================
    user = relationship(
        "User",
        back_populates="cards"
    )

    company = relationship(
        "Company",
        back_populates="cards"
    )

    profile = relationship(
        "Profile",
        back_populates="cards"
    )

    leads = relationship(
        "Lead",
        back_populates="card",
        cascade="all, delete-orphan"
    )

    appointments = relationship(
        "Appointment",
        back_populates="card",
        cascade="all, delete-orphan"
    )
    qr_codes = relationship(
    "QRCode",
    back_populates="card",
    cascade="all, delete-orphan"
    )

    nfc_tags = relationship(
        "NFC",
        back_populates="card",
        cascade="all, delete-orphan"
    )