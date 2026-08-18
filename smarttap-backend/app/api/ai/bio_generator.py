from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user

from app.models.user import User
from app.models.profile import Profile
from app.models.company import Company


router = APIRouter()


# =========================================================
# RESPONSE MODEL
# =========================================================

class BioResponse(BaseModel):
    success: bool
    bio: str


# =========================================================
# BIO GENERATOR
# =========================================================

def build_professional_bio(
    profile: Profile,
    company: Company | None,
) -> str:
    full_name = (
        profile.full_name
        or "SmartTap Professional"
    )

    designation = (
        profile.designation
        or "Professional"
    )

    department = (
        profile.department
        or ""
    )

    company_name = (
        company.company_name
        if company
        else ""
    )

    parts: list[str] = []

    # -----------------------------------------------------
    # INTRODUCTION
    # -----------------------------------------------------

    if company_name:
        intro = (
            f"{full_name} is a {designation} "
            f"at {company_name}"
        )
    else:
        intro = (
            f"{full_name} is a {designation}"
        )

    if department:
        intro += (
            f", working in the "
            f"{department} department"
        )

    intro += "."

    parts.append(intro)

    # -----------------------------------------------------
    # PROFESSIONAL DESCRIPTION
    # -----------------------------------------------------

    parts.append(
        "Focused on creating meaningful professional "
        "connections, delivering value, and building "
        "strong relationships through modern digital "
        "business solutions."
    )

    # -----------------------------------------------------
    # SMARTTAP VALUE
    # -----------------------------------------------------

    parts.append(
        "Connect instantly through this SmartTap profile "
        "to explore contact details, professional links, "
        "and business information."
    )

    return " ".join(parts)


# =========================================================
# GENERATE BIO
# =========================================================

@router.post(
    "/bio",
    response_model=BioResponse,
)
def generate_bio(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    profile = (
        db.query(Profile)
        .filter(
            Profile.user_id ==
            current_user.id
        )
        .order_by(
            Profile.id.desc()
        )
        .first()
    )

    if profile is None:
        raise HTTPException(
            status_code=404,
            detail="Profile not found",
        )

    company = (
        db.query(Company)
        .filter(
            Company.id ==
            profile.company_id,
            Company.owner_id ==
            current_user.id,
        )
        .first()
    )

    bio = build_professional_bio(
        profile,
        company,
    )

    return BioResponse(
        success=True,
        bio=bio,
    )