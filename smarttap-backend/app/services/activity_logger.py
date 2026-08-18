from sqlalchemy.orm import Session
from app.models.activity import Activity


def log_activity(
    db: Session,
    module: str,
    action: str,
    description: str,
    performed_by: str = "Admin",
):
    activity = Activity(
        module=module,
        action=action,
        description=description,
        performed_by=performed_by,
    )

    db.add(activity)
    db.commit()