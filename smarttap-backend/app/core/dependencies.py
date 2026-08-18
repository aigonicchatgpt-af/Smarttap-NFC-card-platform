from fastapi import (
    Depends,
    HTTPException,
    status,
)
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.jwt import verify_access_token
from app.models.user import User


# =========================================================
# PASSWORD CONTEXT
# =========================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


# =========================================================
# OAUTH2
# =========================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login",
)


# =========================================================
# PASSWORD HASH
# =========================================================

def hash_password(
    password: str,
) -> str:
    return pwd_context.hash(password)


# =========================================================
# PASSWORD VERIFY
# =========================================================

def verify_password(
    password: str,
    hashed_password: str,
) -> bool:
    return pwd_context.verify(
        password,
        hashed_password,
    )


# =========================================================
# AUTHENTICATION EXCEPTION
# =========================================================

def credentials_exception():
    return HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={
            "WWW-Authenticate": "Bearer",
        },
    )


# =========================================================
# GET CURRENT LOGGED-IN USER
# =========================================================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    print("=" * 60)
    print("GET CURRENT USER")
    print("=" * 60)

    print("TOKEN RECEIVED:", token)

    # -----------------------------------------------------
    # VERIFY JWT TOKEN
    # -----------------------------------------------------

    payload = verify_access_token(token)

    print("JWT PAYLOAD:", payload)

    if payload is None:
        print("JWT TOKEN INVALID")

        raise credentials_exception()

    # -----------------------------------------------------
    # READ USER ID FROM TOKEN
    # -----------------------------------------------------

    user_id = payload.get("id")

    print("USER ID FROM TOKEN:", user_id)

    if user_id is None:
        print(
            "JWT payload does not contain 'id'"
        )

        raise credentials_exception()

    # -----------------------------------------------------
    # FIND USER
    # -----------------------------------------------------

    user = (
        db.query(User)
        .filter(
            User.id == user_id
        )
        .first()
    )

    print("DATABASE USER:", user)

    if user is None:
        print(
            "No user found for ID:",
            user_id,
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={
                "WWW-Authenticate": "Bearer",
            },
        )

    # -----------------------------------------------------
    # OPTIONAL ACTIVE CHECK
    # -----------------------------------------------------

    if hasattr(
        user,
        "is_active",
    ):
        if user.is_active is False:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="User account is inactive",
            )

    print(
        "AUTHENTICATED USER:",
        user.email,
    )

    print("=" * 60)

    return user