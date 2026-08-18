from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.schemas.notification import (
    NotificationCreate,
    NotificationResponse,
)

from app.api.notifications.service import (
    create_notification,
    get_notifications,
    get_notification,
    mark_as_read,
    delete_notification,
)

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"],
)


# ==========================================
# Create Notification
# ==========================================
@router.post("/", response_model=NotificationResponse)
def create(data: NotificationCreate, db: Session = Depends(get_db)):
    return create_notification(db, data)


# ==========================================
# Get All Notifications
# ==========================================
@router.get("/", response_model=list[NotificationResponse])
def all_notifications(db: Session = Depends(get_db)):
    return get_notifications(db)


# ==========================================
# Get Notification By ID
# ==========================================
@router.get("/{notification_id}", response_model=NotificationResponse)
def one(notification_id: int, db: Session = Depends(get_db)):

    notification = get_notification(db, notification_id)

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return notification


# ==========================================
# Mark As Read
# ==========================================
@router.put("/{notification_id}/read", response_model=NotificationResponse)
def read(notification_id: int, db: Session = Depends(get_db)):

    notification = mark_as_read(db, notification_id)

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return notification


# ==========================================
# Delete Notification
# ==========================================
@router.delete("/{notification_id}")
def delete(notification_id: int, db: Session = Depends(get_db)):

    notification = delete_notification(db, notification_id)

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    return notification