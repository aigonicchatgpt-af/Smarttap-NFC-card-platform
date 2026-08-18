from sqlalchemy.orm import Session

from app.models.card import Card
from app.models.nfc import NFC


def link_nfc(
    db: Session,
    card_id: int,
    nfc_uid: str,
    current_user
):

    card = db.query(Card).filter(
        Card.id == card_id,
        Card.user_id == current_user.id,
        Card.is_active == True
    ).first()

    if card is None:
        return "CARD_NOT_FOUND"

    existing = db.query(NFC).filter(
        NFC.nfc_uid == nfc_uid
    ).first()

    if existing:
        return "NFC_ALREADY_LINKED"

    nfc = NFC(
        card_id=card.id,
        nfc_uid=nfc_uid,
        is_active=True
    )

    db.add(nfc)
    db.commit()
    db.refresh(nfc)

    return nfc