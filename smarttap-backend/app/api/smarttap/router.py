from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.card import (
    CardCreate,
    CardUpdate,
    CardResponse,
)

from app.schemas.public_card import PublicCardResponse

from app.api.smarttap.service import (
    create_card,
    get_my_card,
    get_my_cards,
    get_my_card_by_id,
    get_public_card,
    get_public_card_details,
    update_card,
    update_card_by_id,
    delete_card,
    delete_card_by_id,
    toggle_card_status,
    toggle_card_status_by_id,
)


router = APIRouter(
    prefix="/smarttap",
    tags=["SmartTap"],
)


# =========================================================
# CREATE CARD
# =========================================================

@router.post(
    "/",
    response_model=CardResponse,
    status_code=status.HTTP_201_CREATED,
)
def create(
    data: CardCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = create_card(
        db,
        data,
        current_user,
    )

    if card == "COMPANY_NOT_FOUND":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found",
        )

    if card == "PROFILE_NOT_FOUND":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found",
        )

    if card == "SLUG_EXISTS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slug already exists",
        )

    return card


# =========================================================
# GET ALL CARDS OF LOGGED-IN USER
#
# IMPORTANT:
# KEEP THIS BEFORE /{slug}
# =========================================================

@router.get(
    "/me/cards",
    response_model=list[CardResponse],
)
def my_cards(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_my_cards(
        db,
        current_user,
    )


# =========================================================
# GET LATEST / CURRENT USER CARD
# =========================================================

@router.get(
    "/me",
    response_model=CardResponse,
)
def my_card(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = get_my_card(
        db,
        current_user,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return card


# =========================================================
# GET SPECIFIC CARD BY ID
#
# IMPORTANT:
# Logged-in user can only access own card
# =========================================================

@router.get(
    "/cards/{card_id}",
    response_model=CardResponse,
)
def my_card_by_id(
    card_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = get_my_card_by_id(
        db,
        card_id,
        current_user,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return card


# =========================================================
# UPDATE SPECIFIC CARD BY ID
# =========================================================

@router.put(
    "/cards/{card_id}",
    response_model=CardResponse,
)
def update_by_id(
    card_id: int,
    data: CardUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = update_card_by_id(
        db,
        card_id,
        data,
        current_user,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    if card == "SLUG_EXISTS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slug already exists",
        )

    return card


# =========================================================
# DELETE / SOFT DELETE SPECIFIC CARD
# =========================================================

@router.delete(
    "/cards/{card_id}",
)
def delete_by_id(
    card_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_card_by_id(
        db,
        card_id,
        current_user,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return {
        "success": True,
        "message": "Card disabled successfully",
    }


# =========================================================
# TOGGLE SPECIFIC CARD STATUS
# =========================================================

@router.patch(
    "/cards/{card_id}/toggle",
    response_model=CardResponse,
)
def toggle_by_id(
    card_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = toggle_card_status_by_id(
        db,
        card_id,
        current_user,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return card


# =========================================================
# PUBLIC LANDING CARD
#
# IMPORTANT:
# KEEP THIS BEFORE /{slug}
# =========================================================

@router.get(
    "/public/{slug}",
    response_model=PublicCardResponse,
)
def public_card_details(
    slug: str,
    db: Session = Depends(get_db),
):
    card = get_public_card_details(
        db,
        slug,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Public card not found",
        )

    return card


# =========================================================
# UPDATE CURRENT / LATEST CARD
# =========================================================

@router.put(
    "/",
    response_model=CardResponse,
)
def update(
    data: CardUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = update_card(
        db,
        data,
        current_user,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    if card == "SLUG_EXISTS":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Slug already exists",
        )

    return card


# =========================================================
# DELETE / SOFT DELETE CURRENT CARD
# =========================================================

@router.delete("/")
def delete(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_card(
        db,
        current_user,
    )

    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return {
        "success": True,
        "message": "Card disabled successfully",
    }


# =========================================================
# TOGGLE CURRENT CARD
# =========================================================

@router.patch(
    "/toggle",
    response_model=CardResponse,
)
def toggle(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = toggle_card_status(
        db,
        current_user,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return card


# =========================================================
# BASIC PUBLIC CARD
#
# KEEP THIS LAST
# =========================================================

@router.get(
    "/{slug}",
    response_model=CardResponse,
)
def public_card(
    slug: str,
    db: Session = Depends(get_db),
):
    card = get_public_card(
        db,
        slug,
    )

    if card is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Card not found",
        )

    return card