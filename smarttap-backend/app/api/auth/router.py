from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm

from app.schemas.auth import (
    RegisterSchema,
    LoginSchema,
    RefreshTokenSchema,
    ForgotPasswordSchema,
    VerifyOTPSchema,
    ResetPasswordSchema,
)

from app.core.database import get_db

from app.api.auth.service import (
    register_user,
    login_user,
    refresh_access_token,
    forgot_password,
    verify_otp,
    reset_password,
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# =========================================================
# REGISTER
# =========================================================

@router.post("/register")
def register(
    data: RegisterSchema,
    db: Session = Depends(get_db),
):
    user = register_user(
        db,
        data,
    )

    if user is None:
        raise HTTPException(
            status_code=400,
            detail="Email already exists",
        )

    return {
        "message": "Registration successful",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
        },
    }


# =========================================================
# LOGIN
# =========================================================

@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    data = LoginSchema(
        email=form_data.username.strip().lower(),
        password=form_data.password,
    )

    tokens = login_user(
        db,
        data,
    )

    if tokens is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={
                "WWW-Authenticate": "Bearer",
            },
        )

    return {
        "access_token": tokens["access_token"],
        "refresh_token": tokens["refresh_token"],
        "token_type": "bearer",

        # IMPORTANT
        # Return exact logged-in user
        "user": tokens["user"],
    }


# =========================================================
# REFRESH TOKEN
# =========================================================

@router.post("/refresh")
def refresh_token(
    data: RefreshTokenSchema,
):
    access_token = refresh_access_token(
        data.refresh_token
    )

    if access_token is None:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token",
        )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


# =========================================================
# FORGOT PASSWORD
# =========================================================

@router.post("/forgot-password")
def forgot_password_api(
    data: ForgotPasswordSchema,
    db: Session = Depends(get_db),
):
    result = forgot_password(
        db,
        data.email,
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="User not found",
        )

    return {
        "message": "OTP sent successfully",
    }


# =========================================================
# VERIFY OTP
# =========================================================

@router.post("/verify-otp")
def verify_otp_api(
    data: VerifyOTPSchema,
    db: Session = Depends(get_db),
):
    result = verify_otp(
        db,
        data.email,
        data.otp,
    )

    if not result:
        raise HTTPException(
            status_code=400,
            detail="Invalid or Expired OTP",
        )

    return {
        "message": "OTP verified successfully",
    }


# =========================================================
# RESET PASSWORD
# =========================================================

@router.post("/reset-password")
def reset_password_api(
    data: ResetPasswordSchema,
    db: Session = Depends(get_db),
):
    result = reset_password(
        db,
        data.email,
        data.otp,
        data.new_password,
    )

    if not result:
        raise HTTPException(
            status_code=400,
            detail="Invalid OTP",
        )

    return {
        "message": "Password reset successfully",
    }