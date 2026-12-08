from fastapi import APIRouter
from app.api import auth, users, tasks, agents, memory, settings

router = APIRouter()
router.include_router(auth.router)
router.include_router(users.router)
router.include_router(tasks.router)
router.include_router(agents.router)
router.include_router(memory.router)
router.include_router(settings.router)
