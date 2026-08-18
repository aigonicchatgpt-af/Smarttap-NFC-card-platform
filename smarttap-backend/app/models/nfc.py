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


class NFC(Base):
    __tablename__ = "nfc_tags"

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
    # NFC Details
    # ==========================================
    tag_uid = Column(
        String(100),
        unique=True,
        nullable=False
    )

    serial_number = Column(
        String(100),
        unique=True,
        nullable=True
    )

    is_active = Column(
        Boolean,
        default=True
    )

    # ==========================================
    # Created Time
    # ==========================================
    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    # ==========================================
    # Relationship
    # ==========================================
    card = relationship(
        "Card",
        back_populates="nfc_tags"
    )