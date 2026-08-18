from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from app.models.user import User
from app.models.password_reset_otp import PasswordResetOTP

from app.core.security import (
    hash_password,
    verify_password,
)

from app.core.jwt import (
    create_access_token,
    create_refresh_token,
    verify_refresh_token,
)

from app.utils.otp import generate_otp
from app.services.email_service import send_otp_email


# =========================================================
# REGISTER USER
# =========================================================

def register_user(
    db: Session,
    data,
):
    normalized_email = (
        data.email.strip().lower()
    )

    existing_user = (
        db.query(User)
        .filter(
            User.email == normalized_email
        )
        .first()
    )

    if existing_user:
        return None

    user = User(
        full_name=data.full_name.strip(),
        email=normalized_email,
        password=hash_password(
            data.password
        ),
        role="Employee",
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


# =========================================================
# LOGIN USER
# =========================================================

def login_user(
    db: Session,
    data,
):
    normalized_email = (
        data.email.strip().lower()
    )

    user = (
        db.query(User)
        .filter(
            User.email == normalized_email
        )
        .first()
    )

    if user is None:
        return None

    is_password_valid = verify_password(
        data.password,
        user.password,
    )

    if not is_password_valid:
        return None

    # =====================================================
    # ACCESS TOKEN
    # =====================================================

    access_token = create_access_token(
        {
            "sub": user.email,
            "id": user.id,
            "role": user.role,
        }
    )

    # =====================================================
    # REFRESH TOKEN
    # =====================================================

    refresh_token = create_refresh_token(
        {
            "sub": user.email,
            "id": user.id,
            "role": user.role,
        }
    )

    # =====================================================
    # RETURN TOKENS + EXACT LOGGED-IN USER
    # =====================================================

    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
        },
    }


# =========================================================
# REFRESH ACCESS TOKEN
# =========================================================

def refresh_access_token(
    refresh_token: str,
):
    payload = verify_refresh_token(
        refresh_token
    )

    if payload is None:
        return None

    user_id = payload.get("id")
    email = payload.get("sub")
    role = payload.get("role")

    if (
        user_id is None
        or email is None
    ):
        return None

    access_token = create_access_token(
        {
            "sub": email,
            "id": user_id,
            "role": role,
        }
    )

    return access_token


# =========================================================
# FORGOT PASSWORD
# =========================================================

def forgot_password(
    db: Session,
    email: str,
):
    normalized_email = (
        email.strip().lower()
    )

    user = (
        db.query(User)
        .filter(
            User.email == normalized_email
        )
        .first()
    )

    if user is None:
        return None

    # Remove previous OTPs for this email
    (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email
            == normalized_email
        )
        .delete()
    )

    otp = generate_otp()

    otp_data = PasswordResetOTP(
        email=normalized_email,
        otp=otp,
        expires_at=(
            datetime.utcnow()
            + timedelta(minutes=5)
        ),
    )

    db.add(otp_data)
    db.commit()

    send_otp_email(
        normalized_email,
        otp,
    )

    return True


# =========================================================
# VERIFY OTP
# =========================================================

def verify_otp(
    db: Session,
    email: str,
    otp: str,
):
    normalized_email = (
        email.strip().lower()
    )

    otp_record = (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email
            == normalized_email,
            PasswordResetOTP.otp
            == otp,
        )
        .first()
    )

    if otp_record is None:
        return False

    if (
        otp_record.expires_at
        < datetime.utcnow()
    ):
        return False

    return True


# =========================================================
# RESET PASSWORD
# =========================================================

def reset_password(
    db: Session,
    email: str,
    otp: str,
    new_password: str,
):
    normalized_email = (
        email.strip().lower()
    )

    valid = verify_otp(
        db,
        normalized_email,
        otp,
    )

    if not valid:
        return False

    user = (
        db.query(User)
        .filter(
            User.email
            == normalized_email
        )
        .first()
    )

    if user is None:
        return False

    user.password = hash_password(
        new_password
    )

    db.commit()
    db.refresh(user)

    # Remove OTP after successful password reset
    (
        db.query(PasswordResetOTP)
        .filter(
            PasswordResetOTP.email
            == normalized_email
        )
        .delete()
    )

    db.commit()

    return True