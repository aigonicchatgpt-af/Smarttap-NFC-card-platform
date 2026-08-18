from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
)

from app.models.card import Card
from app.models.nfc import NFC
from app.models.analytics import Analytics

from app.schemas.nfc import (
    NFCCreate,
    NFCUpdate,
    NFCResponse,
)


router = APIRouter(
    prefix="/nfc",
    tags=["NFC"],
)


# ==========================================================
# REGISTER NFC TAG
# ==========================================================

@router.post(
    "/",
    response_model=NFCResponse,
    status_code=status.HTTP_201_CREATED,
)
def register_nfc(
    data: NFCCreate,
    db: Session = Depends(get_db),
    current_user=Depends(
        get_current_user
    ),
):
    # ------------------------------------------------------
    # Check card ownership
    # ------------------------------------------------------

    card = (
        db.query(Card)
        .filter(
            Card.id == data.card_id,
            Card.user_id ==
            current_user.id,
        )
        .first()
    )

    if card is None:
        raise HTTPException(
            status_code=404,
            detail="Card not found",
        )

    # ------------------------------------------------------
    # Duplicate NFC UID
    # ------------------------------------------------------

    existing = (
        db.query(NFC)
        .filter(
            NFC.tag_uid ==
            data.tag_uid
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail=(
                "NFC Tag already registered"
            ),
        )

    # ------------------------------------------------------
    # Duplicate serial number
    # ------------------------------------------------------

    if data.serial_number:
        serial_exists = (
            db.query(NFC)
            .filter(
                NFC.serial_number ==
                data.serial_number
            )
            .first()
        )

        if serial_exists:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Serial number already exists"
                ),
            )

    # ------------------------------------------------------
    # One NFC per card
    # ------------------------------------------------------

    linked = (
        db.query(NFC)
        .filter(
            NFC.card_id ==
            data.card_id
        )
        .first()
    )

    if linked:
        raise HTTPException(
            status_code=400,
            detail=(
                "Card already linked "
                "with another NFC tag"
            ),
        )

    # ------------------------------------------------------
    # Create NFC
    # ------------------------------------------------------

    nfc = NFC(
        card_id=data.card_id,
        tag_uid=data.tag_uid,
        serial_number=
            data.serial_number,
        is_active=True,
    )

    db.add(nfc)
    db.commit()
    db.refresh(nfc)

    return nfc


# ==========================================================
# GET MY NFC TAGS
# ==========================================================

@router.get(
    "/",
    response_model=list[NFCResponse],
)
def get_all_nfc(
    db: Session = Depends(get_db),
    current_user=Depends(
        get_current_user
    ),
):
    return (
        db.query(NFC)
        .join(
            Card,
            Card.id ==
            NFC.card_id,
        )
        .filter(
            Card.user_id ==
            current_user.id
        )
        .order_by(
            NFC.created_at.desc()
        )
        .all()
    )


# ==========================================================
# GET NFC BY UID
# ==========================================================

@router.get(
    "/{uid}",
    response_model=NFCResponse,
)
def get_nfc(
    uid: str,
    db: Session = Depends(get_db),
    current_user=Depends(
        get_current_user
    ),
):
    nfc = (
        db.query(NFC)
        .join(
            Card,
            Card.id ==
            NFC.card_id,
        )
        .filter(
            NFC.tag_uid == uid,
            Card.user_id ==
            current_user.id,
        )
        .first()
    )

    if nfc is None:
        raise HTTPException(
            status_code=404,
            detail="NFC Tag not found",
        )

    return nfc


# ==========================================================
# UPDATE NFC
# ==========================================================

@router.put(
    "/{uid}",
    response_model=NFCResponse,
)
def update_nfc(
    uid: str,
    data: NFCUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(
        get_current_user
    ),
):
    nfc = (
        db.query(NFC)
        .join(
            Card,
            Card.id ==
            NFC.card_id,
        )
        .filter(
            NFC.tag_uid == uid,
            Card.user_id ==
            current_user.id,
        )
        .first()
    )

    if nfc is None:
        raise HTTPException(
            status_code=404,
            detail="NFC Tag not found",
        )

    update_data = (
        data.model_dump(
            exclude_unset=True
        )
    )

    # ------------------------------------------------------
    # New tag UID duplicate check
    # ------------------------------------------------------

    if "tag_uid" in update_data:
        duplicate = (
            db.query(NFC)
            .filter(
                NFC.tag_uid ==
                update_data[
                    "tag_uid"
                ],
                NFC.id != nfc.id,
            )
            .first()
        )

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail=(
                    "NFC Tag already registered"
                ),
            )

    # ------------------------------------------------------
    # Serial duplicate check
    # ------------------------------------------------------

    if (
        "serial_number"
        in update_data
        and update_data[
            "serial_number"
        ]
    ):
        duplicate = (
            db.query(NFC)
            .filter(
                NFC.serial_number ==
                update_data[
                    "serial_number"
                ],
                NFC.id != nfc.id,
            )
            .first()
        )

        if duplicate:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Serial number already exists"
                ),
            )

    # ------------------------------------------------------
    # Apply updates
    # ------------------------------------------------------

    for key, value in (
        update_data.items()
    ):
        setattr(
            nfc,
            key,
            value,
        )

    db.commit()
    db.refresh(nfc)

    return nfc


# ==========================================================
# TOGGLE NFC ACTIVE STATUS
# ==========================================================

@router.patch(
    "/{uid}/toggle",
    response_model=NFCResponse,
)
def toggle_nfc(
    uid: str,
    db: Session = Depends(get_db),
    current_user=Depends(
        get_current_user
    ),
):
    nfc = (
        db.query(NFC)
        .join(
            Card,
            Card.id ==
            NFC.card_id,
        )
        .filter(
            NFC.tag_uid == uid,
            Card.user_id ==
            current_user.id,
        )
        .first()
    )

    if nfc is None:
        raise HTTPException(
            status_code=404,
            detail="NFC Tag not found",
        )

    nfc.is_active = (
        not nfc.is_active
    )

    db.commit()
    db.refresh(nfc)

    return nfc


# ==========================================================
# DELETE NFC
# ==========================================================

@router.delete("/{uid}")
def delete_nfc(
    uid: str,
    db: Session = Depends(get_db),
    current_user=Depends(
        get_current_user
    ),
):
    nfc = (
        db.query(NFC)
        .join(
            Card,
            Card.id ==
            NFC.card_id,
        )
        .filter(
            NFC.tag_uid == uid,
            Card.user_id ==
            current_user.id,
        )
        .first()
    )

    if nfc is None:
        raise HTTPException(
            status_code=404,
            detail="NFC Tag not found",
        )

    db.delete(nfc)
    db.commit()

    return {
        "success": True,
        "message":
            "NFC Tag deleted successfully",
    }


# ==========================================================
# PUBLIC NFC TAP
# ==========================================================
#
# IMPORTANT:
# Keep this BEFORE any future generic dynamic
# routes that might conflict.
#
# Example:
#
# GET /nfc/tap/04AABBCCDDEE
#
# ==========================================================

@router.get("/tap/{uid}")
def public_nfc_tap(
    uid: str,
    db: Session = Depends(get_db),
):
    # ------------------------------------------------------
    # Find active NFC tag
    # ------------------------------------------------------

    nfc = (
        db.query(NFC)
        .filter(
            NFC.tag_uid == uid,
            NFC.is_active.is_(True),
        )
        .first()
    )

    if nfc is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "NFC Tag not found "
                "or inactive"
            ),
        )

    # ------------------------------------------------------
    # Find active/public card
    # ------------------------------------------------------

    card = (
        db.query(Card)
        .filter(
            Card.id == nfc.card_id,
            Card.is_active.is_(
                True
            ),
            Card.is_public.is_(
                True
            ),
        )
        .first()
    )

    if card is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "SmartTap card is "
                "not available"
            ),
        )

    # ------------------------------------------------------
    # Update tap counter
    # ------------------------------------------------------

    card.total_taps = (
        card.total_taps or 0
    ) + 1

    # ------------------------------------------------------
    # Analytics
    # ------------------------------------------------------

    analytics = Analytics(
        card_id=card.id,
        event_type="NFC_TAP",
        visitor_ip=None,
        device=None,
        browser=None,
        os=None,
        country=None,
        city=None,
    )

    db.add(analytics)

    db.commit()
    db.refresh(card)

    # ------------------------------------------------------
    # Frontend can redirect to:
    #
    # /card/{slug}
    # ------------------------------------------------------

    return {
        "success": True,
        "card_id": card.id,
        "card_name":
            card.card_name,
        "slug":
            card.slug,
        "tag_uid":
            nfc.tag_uid,
        "total_taps":
            card.total_taps,
        "redirect_path":
            f"/card/{card.slug}",
    }