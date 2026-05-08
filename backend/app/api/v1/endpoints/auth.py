from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser, DbSession
from app.core.config import get_settings
from app.core.security import create_access_token
from app.schemas.auth import LoginRequest, RegisterRequest, RegisterResponse, TokenResponse, UserPublic
from app.services import auth_service

router = APIRouter()


def _token_response(user_id: str) -> TokenResponse:
    s = get_settings()
    token = create_access_token(user_id)
    return TokenResponse(
        access_token=token,
        expires_in=s.access_token_expire_minutes * 60,
    )


@router.post("/login", response_model=TokenResponse, summary="Obtain JWT access token")
def login(body: LoginRequest, db: DbSession):
    user = auth_service.authenticate_user(db, body.email, body.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    return _token_response(user.id)


@router.post("/register", response_model=RegisterResponse, summary="Create account (if enabled) and return JWT")
def register(body: RegisterRequest, db: DbSession):
    if not get_settings().allow_registration:
        raise HTTPException(status_code=403, detail="Registration is disabled")
    if auth_service.get_user_by_email(db, body.email):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = auth_service.create_user(db, body)
    tok = _token_response(user.id)
    return RegisterResponse(
        access_token=tok.access_token,
        token_type=tok.token_type,
        expires_in=tok.expires_in,
        user=UserPublic(id=user.id, email=user.email, full_name=user.full_name, is_active=user.is_active),
    )


me_router = APIRouter()


@me_router.get("/me", response_model=UserPublic, summary="Current user from JWT")
def me(user: CurrentUser):
    return UserPublic(id=user.id, email=user.email, full_name=user.full_name, is_active=user.is_active)
