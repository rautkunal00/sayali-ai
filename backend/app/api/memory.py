import asyncio
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.database import get_db
from app.models.user import User
from app.api.users import get_current_user
from app.memory import get_vector_store

router = APIRouter(prefix="/memory", tags=["Memory"])

class MemoryCreate(BaseModel):
    content: str
    memory_type: Optional[str] = "document"

def _get_memory_store(available_ok: bool = True):
    store = get_vector_store(use_chroma=False)
    return store

@router.get("/", response_model=List[dict])
async def list_memory(
    query: Optional[str] = None,
    limit: int = 100,
    current_user: User = Depends(get_current_user)
):
    store = _get_memory_store()
    
    if query:
        results = await store.search(query, n_results=limit, filter={"user_id": current_user.id})
        return [{"id": r["id"], "type": r.get("metadata", {}).get("type", "document"), 
                 "content": r["document"], "created_at": r.get("metadata", {}).get("created_at")}
                for r in results]
    
    items = await store.list(limit=limit)
    return [{"id": item["id"], "type": item.get("metadata", {}).get("type", "document"),
             "content": item["document"], "created_at": item.get("metadata", {}).get("created_at")}
            for item in items]

@router.post("/", response_model=dict, status_code=201)
async def create_memory(
    request: MemoryCreate,
    current_user: User = Depends(get_current_user)
):
    store = _get_memory_store()
    import time
    memory_id = f"mem-{int(time.time())}-{hash(request.content) % 10000}"
    
    metadata = {
        "user_id": current_user.id,
        "type": request.memory_type,
        "created_at": datetime.utcnow().isoformat()
    }
    
    await store.add(id=memory_id, text=request.content, metadata=metadata)
    
    return {
        "id": memory_id,
        "type": request.memory_type,
        "content": request.content,
        "created_at": metadata["created_at"],
        "user_id": current_user.id
    }