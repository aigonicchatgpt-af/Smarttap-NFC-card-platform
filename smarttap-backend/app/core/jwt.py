from datetime import (
    datetime,
    timedelta,
    timezone,
)

from jose import JWTError, jwt

from app.core.config import (
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES,
    REFRESH_TOKEN_EXPIRE_DAYS,
)


# =========================================================
# ACCESS TOKEN
# =========================================================

def create_access_token(
    data: dict,
) -> str:
    to_encode = data.copy()

    expire = (
        datetime.now(timezone.utc)
        + timedelta(
            minutes=ACCESS_TOKEN_EXPIRE_MINUTES
        )
    )

    to_encode.update(
        {
            "exp": expire,
            "type": "access",
        }
    )

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM,
    )


# =========================================================
# REFRESH TOKEN
# =========================================================

def create_refresh_token(
    data: dict,
) -> str:
    to_encode = data.copy()

    expire = (
        datetime.now(timezone.utc)
        + timedelta(
            days=REFRESH_TOKEN_EXPIRE_DAYS
        )
    )

    to_encode.update(
        {
            "exp": expire,
            "type": "refresh",
        }
    )

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM,
    )


# =========================================================
# VERIFY ACCESS TOKEN
# =========================================================

def verify_access_token(
    token: str,
):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )

        if payload.get("type") != "access":
            print(
                "JWT ERROR: token is not access token"
            )

            return None

        return payload

    except JWTError as error:
        print(
            "ACCESS TOKEN JWT ERROR:",
            str(error),
        )

        return None


# =========================================================
# VERIFY REFRESH TOKEN
# =========================================================

def verify_refresh_token(
    token: str,
):
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM],
        )

        if payload.get("type") != "refresh":
            print(
                "JWT ERROR: token is not refresh token"
            )

            return None

        return payload

    except JWTError as error:
        print(
            "REFRESH TOKEN JWT ERROR:",
            str(error),
        )

        return None