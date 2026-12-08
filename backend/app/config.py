import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "SAYALI AI Ecosystem"
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "sayali-super-secret-key-change-in-production-123456")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite+pysqlite:///./sayali.db")
    FREELLM_API_KEY: str = os.getenv("FREELLM_API_KEY", "")
    FREELLM_BASE_URL: str = os.getenv("FREELLM_BASE_URL", "https://api.freellm.example/v1")

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True
    )

settings = Settings()
