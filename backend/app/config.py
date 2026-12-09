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
    WHISPER_API_KEY: str = os.getenv("WHISPER_API_KEY", "")
    WHISPER_MODEL_PATH: str = os.getenv("WHISPER_MODEL_PATH", "./models/whisper")
    WHISPER_MODEL_SIZE: str = os.getenv("WHISPER_MODEL_SIZE", "medium")
    PIPER_MODEL_PATH: str = os.getenv("PIPER_MODEL_PATH", "./models/piper")
    PIPER_VOICE: str = os.getenv("PIPER_VOICE", "female")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")

    model_config = SettingsConfigDict(
        env_file="../.env",
        case_sensitive=True,
        extra="allow"
    )

settings = Settings()
