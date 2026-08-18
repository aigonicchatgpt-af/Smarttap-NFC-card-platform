from sqlalchemy.orm import Session
from app.models.user import User


# ==========================================
# Get All Users
# ==========================================
def get_all_users(db: Session):
    return db.query(User).all()


# ==========================================
# Get User By ID
# ==========================================
def get_user_by_id(db: Session, user_id: int):
    return db.query(User).filter(User.id == user_id).first()


# ==========================================
# Delete User
# ==========================================
def delete_user(db: Session, user_id: int):

    user = db.query(User).filter(User.id == user_id).first()

    if user is None:
        return None

    db.delete(user)
    db.commit()

    return {"message": "User deleted successfully"}