from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
# IMPORTANT:
# /users/me work ஆகுற SAME dependency இதுதான்
from app.core.dependencies import get_current_user

from app.models.user import User

from app.schemas.dashboard import DashboardResponse

from app.api.crm.dashboards.service import (
    get_dashboard,
)


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"],
)


# =========================================================
# CURRENT LOGGED-IN USER DASHBOARD
# =========================================================

@router.get(
    "/",
    response_model=DashboardResponse,
)
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return get_dashboard(
        db=db,
        current_user=current_user,
    )