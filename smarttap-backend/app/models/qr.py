from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class QRCode(Base):
    __tablename__ = "qr_codes"

    id = Column(Integer, primary_key=True, index=True)

    card_id = Column(
        Integer,
        ForeignKey("cards.id"),
        nullable=False
    )

    qr_image = Column(String(255))
    qr_url = Column(String(255))

    card = relationship(
        "Card",
        back_populates="qr_codes"
    )