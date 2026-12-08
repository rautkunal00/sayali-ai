import logging
import json
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.api import router as api_router
from app.utils.logging import logger
from app.queue.arq_redis import startup_redis_pool, shutdown_redis_pool
from app.core.orchestrator import orchestrator
from app.core.task_engine import task_engine

socketio_server = None
socket_app = None
connected_clients = {}

def get_socketio_server():
    global socketio_server
    if socketio_server is None:
        import socketio
        socketio_server = socketio.AsyncServer(
            async_mode="asgi",
            cors_allowed_origins=["*"],
            logger=True,
            engineio_logger=True,
        )
    return socketio_server

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up SAYALI AI Ecosystem Backend...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables verified/created successfully.")
    
    redis_ready = await startup_redis_pool()
    if redis_ready:
        logger.info("Redis/ARQ integration ready")
    
    orchestrator._load_providers_from_config()
    logger.info(f"Loaded providers: {orchestrator.list_available_providers()}")
    
    yield
    
    await shutdown_redis_pool()
    logger.info("Shutting down SAYALI AI Ecosystem Backend...")

def create_app() -> FastAPI:
    global socket_app
    
    app = FastAPI(
        title=settings.PROJECT_NAME,
        version=settings.VERSION,
        openapi_url=f"{settings.API_V1_STR}/openapi.json",
        lifespan=lifespan
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        max_age=3600,
    )

    app.include_router(api_router, prefix=settings.API_V1_STR)

    @app.get("/")
    def root():
        return {"name": settings.PROJECT_NAME, "version": settings.VERSION, "status": "online"}

    @app.get("/health")
    async def health():
        import psutil
        return {
            "status": "healthy",
            "cpu_percent": psutil.cpu_percent(),
            "memory_percent": psutil.virtual_memory().percent,
            "providers": orchestrator.list_available_providers(),
        }

    socketapp = get_socketio_server()
    import socketio
    
    @socketapp.event
    async def connect(sid, environ, auth):
        token = auth.get("token") if auth else None
        if token:
            from app.core.security import decode_access_token
            payload = decode_access_token(token)
            if payload:
                user_id = payload.get("sub")
                connected_clients[sid] = user_id
                logger.info(f"Client {sid} connected as user {user_id}")
        return True

    @socketapp.event
    async def disconnect(sid):
        user_id = connected_clients.pop(sid, None)
        logger.info(f"Client {sid} disconnected (user: {user_id})")

    @socketapp.event
    async def join_room(sid, room):
        socketapp.enter_room(sid, room)

    @socketapp.event
    async def emit_task_update(sid, data):
        task_id = data.get("task_id")
        if task_id:
            state = task_engine.get_task_state(task_id)
            if state:
                await socketapp.emit("task_update", state, room=sid)

    socket_app = socketio.ASGIApp(socketapp, other_asgi_app=app)
    
    @app.websocket("/ws/task-updates")
    async def task_updates_ws(websocket: WebSocket):
        await websocket.accept()
        try:
            while True:
                data = await websocket.receive_json()
                if "task_id" in data:
                    task_id = data["task_id"]
                    current_state = task_engine.get_task_state(task_id)
                    if current_state:
                        await websocket.send_json(current_state)
        except Exception as e:
            logger.error(f"WebSocket error: {e}")
        finally:
            await websocket.close()

    return app

app = create_app()

def get_socket_app():
    global socket_app
    return socket_app if socket_app else app