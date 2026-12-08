from fastapi import APIRouter
from app.api import auth, users, tasks, agents, memory, settings, voice, vision, scheduler, skills

router = APIRouter()
router.include_router(auth.router)
router.include_router(users.router)
router.include_router(tasks.router)
router.include_router(agents.router)
router.include_router(memory.router)
router.include_router(settings.router)
router.include_router(voice.router)
router.include_router(vision.router)
router.include_router(scheduler.router)
router.include_router(skills.router)
