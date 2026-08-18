from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User

from app.api.users.service import (
    get_all_users,
    get_user_by_id,
    delete_user,
)


router = APIRouter(
    prefix="/users",
    tags=["Users"],
)


# =========================================================
# CURRENT LOGGED-IN USER
# =========================================================

@router.get("/me")
def get_my_profile(
    current_user: User = Depends(
        get_current_user
    ),
):
    """
    Return the exact user associated
    with the current JWT access token.
    """

    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": getattr(
            current_user,
            "is_active",
            True,
        ),
        "company_id": getattr(
            current_user,
            "company_id",
            None,
        ),
        "created_at": getattr(
            current_user,
            "created_at",
            None,
        ),
        "updated_at": getattr(
            current_user,
            "updated_at",
            None,
        ),
    }


# =========================================================
# GET ALL USERS
# =========================================================

@router.get("/")
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return get_all_users(db)


# =========================================================
# GET USER BY ID
# =========================================================

@router.get("/{user_id}")
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    user = get_user_by_id(
        db,
        user_id,
    )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return user


# =========================================================
# DELETE USER
# =========================================================

@router.delete("/{user_id}")
def remove_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    user = delete_user(
        db,
        user_id,
    )

    if user is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return user