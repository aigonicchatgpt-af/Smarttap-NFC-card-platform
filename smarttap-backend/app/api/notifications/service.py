from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.schemas.notification import NotificationCreate


# ==========================================
# Create Notification
# ==========================================
def create_notification(db: Session, notification: NotificationCreate):
    db_notification = Notification(**notification.model_dump())

    db.add(db_notification)
    db.commit()
    db.refresh(db_notification)

    return db_notification


# ==========================================
# Get All Notifications
# ==========================================
def get_notifications(db: Session):
    return (
        db.query(Notification)
        .order_by(Notification.created_at.desc())
        .all()
    )


# ==========================================
# Get Notification By ID
# ==========================================
def get_notification(db: Session, notification_id: int):
    return (
        db.query(Notification)
        .filter(Notification.id == notification_id)
        .first()
    )


# ==========================================
# Mark As Read
# ==========================================
def mark_as_read(db: Session, notification_id: int):

    notification = get_notification(db, notification_id)

    if not notification:
        return None

    notification.is_read = True

    db.commit()
    db.refresh(notification)

    return notification


# ==========================================
# Delete Notification
# ==========================================
def delete_notification(db: Session, notification_id: int):

    notification = get_notification(db, notification_id)

    if not notification:
        return None

    db.delete(notification)
    db.commit()

    return {"message": "Notification deleted successfully"}