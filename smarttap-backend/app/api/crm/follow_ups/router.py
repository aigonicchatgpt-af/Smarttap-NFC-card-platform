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

from app.schemas.follow_up import (
    FollowUpCreate,
    FollowUpUpdate,
    FollowUpResponse,
)

from app.api.crm.follow_ups.service import (
    create_followup,
    get_followups,
    get_followup,
    update_followup,
    delete_followup,
)


router = APIRouter(
    prefix="/follow-ups",
    tags=["Follow Ups"],
)


# ==========================================================
# CREATE FOLLOW-UP
# ==========================================================

@router.post(
    "/",
    response_model=FollowUpResponse,
    status_code=status.HTTP_201_CREATED,
)
def create(
    followup: FollowUpCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    created = create_followup(
        db,
        followup,
        current_user,
    )

    if created == "CUSTOMER_NOT_FOUND":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found",
        )

    return created


# ==========================================================
# GET ALL FOLLOW-UPS
# ==========================================================

@router.get(
    "/",
    response_model=list[FollowUpResponse],
)
def get_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_followups(
        db,
        current_user,
    )


# ==========================================================
# GET ONE FOLLOW-UP
# ==========================================================

@router.get(
    "/{followup_id}",
    response_model=FollowUpResponse,
)
def get_one(
    followup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    followup = get_followup(
        db,
        followup_id,
        current_user,
    )

    if followup is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Follow-up not found",
        )

    return followup


# ==========================================================
# UPDATE FOLLOW-UP
# ==========================================================

@router.put(
    "/{followup_id}",
    response_model=FollowUpResponse,
)
def update(
    followup_id: int,
    followup: FollowUpUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    updated = update_followup(
        db,
        followup_id,
        followup,
        current_user,
    )

    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Follow-up not found",
        )

    return updated


# ==========================================================
# DELETE FOLLOW-UP
# ==========================================================

@router.delete(
    "/{followup_id}",
)
def delete(
    followup_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deleted = delete_followup(
        db,
        followup_id,
        current_user,
    )

    if deleted is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Follow-up not found",
        )

    return deleted