from typing import List, Dict, Any, Callable
from fastapi import APIRouter, HTTPException

router = APIRouter()

skill_registry: Dict[str, Callable] = {}

@router.get("/skills")
async def list_skills():
    return {
        "skills": list(skill_registry.keys()),
        "count": len(skill_registry)
    }

@router.post("/skills/register")
async def register_skill(name: str, description: str, handler: Dict[str, Any] = None):
    if name in skill_registry:
        raise HTTPException(status_code=400, detail=f"Skill '{name}' already registered")
    
    skill_registry[name] = {
        "name": name,
        "description": description,
        "handler": handler
    }
    return {"status": "registered", "skill": name}