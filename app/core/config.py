from pathlib import Path
from typing import List, Optional

from pydantic_settings import BaseSettings
from pydantic import AnyUrl, field_validator, validator


class Settings(BaseSettings):
    # Core
    SECRET_KEY: str
    DEBUG: bool = False

    # Database
    DATABASE_URL: Optional[AnyUrl] = None
    DB_ECHO: bool = False

    # JWT
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # App
    ALLOWED_HOSTS: List[str] = ["localhost"]

    class Config:
        env_file = Path(__file__).resolve().parent.parent.parent / ".env"
        env_file_encoding = "utf-8"

    @field_validator("DATABASE_URL")
    def assemble_db_connection(cls, v):
        # Allow using DB_URL or DATABASE_URL in env
        if v:
            return v
        # fallback to generic DB_URL
        import os

        return os.getenv("DB_URL") or os.getenv("DATABASE_URL")


settings = Settings()


__all__ = ["settings", "Settings"]
