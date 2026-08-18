from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.card import Card
from app.models.qr import QRCode

from app.services.qr_service import generate_qr


router = APIRouter(
    prefix="/smarttap/qr",
    tags=["QR Code"],
)


# ==========================================================
# GET ALL QR CODES OF CURRENT USER
# ==========================================================

@router.get("/")
def get_my_qr_codes(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    rows = (
        db.query(QRCode, Card)
        .join(
            Card,
            Card.id == QRCode.card_id,
        )
        .filter(
            Card.user_id == current_user.id
        )
        .order_by(
            QRCode.id.desc()
        )
        .all()
    )

    return [
        {
            "id": qr.id,
            "card_id": qr.card_id,
            "card_name": card.card_name,
            "slug": card.slug,
            "qr_image": qr.qr_image,
            "qr_url": qr.qr_url,
            "is_active": card.is_active,
            "is_public": card.is_public,
        }
        for qr, card in rows
    ]


# ==========================================================
# GET QR BY CARD ID
# ==========================================================

@router.get("/card/{card_id}")
def get_qr_by_card(
    card_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    card = (
        db.query(Card)
        .filter(
            Card.id == card_id,
            Card.user_id == current_user.id,
        )
        .first()
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    qr = (
        db.query(QRCode)
        .filter(
            QRCode.card_id == card.id
        )
        .first()
    )

    if qr is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="QR code not found",
        )

    return {
        "id": qr.id,
        "card_id": qr.card_id,
        "card_name": card.card_name,
        "slug": card.slug,
        "qr_image": qr.qr_image,
        "qr_url": qr.qr_url,
        "is_active": card.is_active,
        "is_public": card.is_public,
    }


# ==========================================================
# GENERATE / REGENERATE QR
# ==========================================================

@router.post("/{card_id}")
def regenerate_qr(
    card_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    card = (
        db.query(Card)
        .filter(
            Card.id == card_id,
            Card.user_id == current_user.id,
        )
        .first()
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    path, url = generate_qr(
        card.slug
    )

    qr = (
        db.query(QRCode)
        .filter(
            QRCode.card_id == card.id
        )
        .first()
    )

    if qr:
        qr.qr_image = path
        qr.qr_url = url

    else:
        qr = QRCode(
            card_id=card.id,
            qr_image=path,
            qr_url=url,
        )

        db.add(qr)

    db.commit()
    db.refresh(qr)

    return {
        "message": "QR generated successfully",
        "id": qr.id,
        "card_id": card.id,
        "card_name": card.card_name,
        "slug": card.slug,
        "qr_image": qr.qr_image,
        "qr_url": qr.qr_url,
        "is_active": card.is_active,
        "is_public": card.is_public,
    }