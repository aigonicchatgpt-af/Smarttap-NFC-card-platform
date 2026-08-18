from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    get_current_user,
)

from app.models.user import User

from app.schemas.analytics import (
    AnalyticsCreate,
    AnalyticsResponse,
)

from app.api.analytics.service import (
    track_event,
    get_card_analytics,
    get_dashboard_stats,
)


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)


# ==========================================================
# TRACK EVENT
# ==========================================================

@router.post(
    "/track",
    response_model=AnalyticsResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_analytics(
    data: AnalyticsCreate,
    db: Session = Depends(get_db),
):
    analytics = track_event(
        db,
        data,
    )

    if analytics is None:
        raise HTTPException(
            status_code=404,
            detail="SmartTap card not found",
        )

    return analytics


# ==========================================================
# CARD ANALYTICS
# ==========================================================

@router.get(
    "/card/{card_id}",
    response_model=list[AnalyticsResponse],
)
def card_analytics(
    card_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    analytics = get_card_analytics(
        db,
        card_id,
        current_user,
    )

    if analytics is None:
        raise HTTPException(
            status_code=404,
            detail="SmartTap card not found",
        )

    return analytics


# ==========================================================
# DASHBOARD
# ==========================================================

@router.get("/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    ),
):
    return get_dashboard_stats(
        db,
        current_user,
    )