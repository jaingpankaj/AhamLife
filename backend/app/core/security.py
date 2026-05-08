from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)


def create_access_token(subject: str) -> str:
    s = get_settings()
    expire = datetime.now(timezone.utc) + timedelta(minutes=s.access_token_expire_minutes)
    payload = {"sub": subject, "exp": expire}
    return jwt.encode(payload, s.jwt_secret_key, algorithm=s.jwt_algorithm)


def decode_token(token: str) -> str | None:
    """Return user id from JWT subject, or None if invalid/expired."""
    s = get_settings()
    try:
        data = jwt.decode(token, s.jwt_secret_key, algorithms=[s.jwt_algorithm])
        sub = data.get("sub")
        if not sub or not isinstance(sub, str):
            return None
        return sub
    except JWTError:
        return None
