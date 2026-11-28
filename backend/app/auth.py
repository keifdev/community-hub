from datetime import datetime, timedelta, timezone
from typing import Optional
import os
import hashlib
import secrets

from dotenv import load_dotenv
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.database import get_db
import app.models as models


load_dotenv()


SECRET_KEY = os.getenv(
    "SECRET_KEY",
    "your-secret-key-change-in-production"
)

ALGORITHM = os.getenv("ALGORITHM", "HS256")

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    """
    Verify a plain password against a SHA256 hash.
    """

    if not plain_password or not hashed_password:
        return False

    calculated_hash = hashlib.sha256(
        plain_password.encode("utf-8")
    ).hexdigest()

    # Use compare_digest for safer hash comparison
    return secrets.compare_digest(
        calculated_hash,
        str(hashed_password).strip()
    )


def get_password_hash(password: str) -> str:
    """
    Create a SHA256 hash for a password.

    Note:
    SHA256 is not recommended for production password storage.
    Use bcrypt/passlib in the future.
    """

    return hashlib.sha256(
        password.encode("utf-8")
    ).hexdigest()


def authenticate_user(
    db: Session,
    username: str,
    password: str
):
    """
    Authenticate a user using username and password.
    """

    # Clean possible accidental spaces
    username = username.strip()

    print("\n========== LOGIN DEBUG ==========")
    print(f"Username received: {repr(username)}")
    print(f"Password received: {repr(password)}")

    user = (
        db.query(models.User)
        .filter(models.User.username == username)
        .first()
    )

    # Check if user exists
    if user is None:
        print("RESULT: User NOT FOUND")
        print("=================================\n")
        return None

    print(f"User found: {user.username}")
    print(f"User ID: {user.id}")
    print(f"Database hash: {repr(user.password_hash)}")

    calculated_hash = hashlib.sha256(
        password.encode("utf-8")
    ).hexdigest()

    print(f"Calculated hash: {calculated_hash}")

    password_valid = verify_password(
        password,
        user.password_hash
    )

    print(f"Password valid: {password_valid}")
    print("=================================\n")

    if not password_valid:
        return None

    return user


def create_access_token(
    data: dict,
    expires_delta: Optional[timedelta] = None
):
    """
    Create a JWT access token.
    """

    to_encode = data.copy()

    if expires_delta:
        expire = (
            datetime.now(timezone.utc)
            + expires_delta
        )
    else:
        expire = (
            datetime.now(timezone.utc)
            + timedelta(
                minutes=ACCESS_TOKEN_EXPIRE_MINUTES
            )
        )

    to_encode.update({
        "exp": expire
    })

    encoded_jwt = jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return encoded_jwt


oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/auth/login"
)


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
):
    """
    Get the currently authenticated user from JWT.
    """

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={
            "WWW-Authenticate": "Bearer"
        }
    )

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id: Optional[str] = payload.get("sub")

        if user_id is None:
            raise credentials_exception

    except JWTError:
        raise credentials_exception

    user = (
        db.query(models.User)
        .filter(models.User.id == user_id)
        .first()
    )

    if user is None:
        raise credentials_exception

    return user


def get_current_active_user(
    current_user=Depends(get_current_user)
):
    """
    Make sure the authenticated user is active.
    """

    if current_user.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Inactive user"
        )

    return current_user