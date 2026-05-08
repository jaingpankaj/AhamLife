import secrets
from pathlib import Path

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

JWT_SECRET_FILENAME = ".jwt_secret"


def data_dir() -> Path:
    root = Path(__file__).resolve().parents[2]
    d = root / "data"
    d.mkdir(parents=True, exist_ok=True)
    return d


def load_or_create_jwt_secret() -> str:
    """Random HS256 secret persisted under backend/data — no manual key or .env required."""
    path = data_dir() / JWT_SECRET_FILENAME
    if path.is_file():
        key = path.read_text(encoding="utf-8").strip()
        if key:
            return key
    key = secrets.token_urlsafe(48)
    path.write_text(key, encoding="utf-8")
    return key


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "AhamLife API"
    app_version: str = "1.0.0"
    database_url: str | None = Field(default=None, description="SQLAlchemy URL; defaults to SQLite under backend/data/")
    cors_origins: list[str] = Field(default_factory=lambda: ["*"])

    # Optional override only — if unset, secret is auto-created in data/.jwt_secret
    jwt_secret_key: str = Field(default="", description="HS256 signing secret (optional)")
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24  # 24 hours
    allow_registration: bool = True

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if v is None:
            return ["*"]
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            s = v.strip()
            if not s:
                return ["*"]
            return [p.strip() for p in s.split(",") if p.strip()]
        return ["*"]

    @model_validator(mode="after")
    def default_sqlite_and_jwt_secret(self):
        if not self.database_url:
            d = data_dir()
            self.database_url = f"sqlite:///{(d / 'ahamlife.db').as_posix()}"
        if not (self.jwt_secret_key or "").strip():
            self.jwt_secret_key = load_or_create_jwt_secret()
        return self


_settings: Settings | None = None


def get_settings() -> Settings:
    global _settings
    if _settings is None:
        _settings = Settings()
    return _settings
