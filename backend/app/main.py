from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.config import settings
from app.database import engine, Base
from app.api import router as api_router
from app.utils.logging import logger

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up SAYALI AI Ecosystem Backend...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified/created successfully.")
    yield
    logger.info("Shutting down SAYALI AI Ecosystem Backend...")

def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version=settings.VERSION,
        openapi_url=f"{settings.API_V1_STR}/openapi.json",
        lifespan=lifespan
    )

    app.include_router(api_router, prefix=settings.API_V1_STR)

    @app.get("/")
    def root():
        return {"name": settings.PROJECT_NAME, "version": settings.VERSION, "status": "online"}

    return app

app = create_app()