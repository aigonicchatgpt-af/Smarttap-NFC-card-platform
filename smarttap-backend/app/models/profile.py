from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    DateTime
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.core.database import Base


class Profile(Base):
    __tablename__ = "profiles"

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

    # ==========================================
    # Personal Information
    # ==========================================
    full_name = Column(String(150), nullable=False)

    designation = Column(String(150))

    department = Column(String(150))

    bio = Column(Text)

    # ==========================================
    # Contact Information
    # ==========================================
    phone = Column(String(20))

    email = Column(String(150))

    website = Column(String(255))

    address = Column(Text)

    # ==========================================
    # Images
    # ==========================================
    profile_image = Column(String(500))

    cover_image = Column(String(500))

    # ==========================================
    # SmartTap
    # ==========================================
    slug = Column(
        String(100),
        unique=True,
        nullable=False
    )

    qr_code = Column(String(500))

    nfc_uid = Column(String(255))

    # ==========================================
    # Social Links
    # ==========================================
    whatsapp = Column(String(100))

    linkedin = Column(String(255))

    github = Column(String(255))

    instagram = Column(String(255))

    facebook = Column(String(255))

    twitter = Column(String(255))

    youtube = Column(String(255))

    # ==========================================
    # Google Maps
    # ==========================================
    map_url = Column(Text)

    # ==========================================
    # Timestamps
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
        back_populates="profile"
    )

    company = relationship(
        "Company",
        back_populates="profiles"
    )

    cards = relationship(
    "Card",
    back_populates="profile"
)