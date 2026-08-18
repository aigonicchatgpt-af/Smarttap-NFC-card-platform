from sqlalchemy.orm import Session
from app.models.activity import Activity


def get_activities(db: Session):
    return (
        db.query(Activity)
        .order_by(Activity.created_at.desc())
        .limit(20)
        .all()
    )