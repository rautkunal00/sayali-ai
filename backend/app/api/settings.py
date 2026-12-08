from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import and_
from app.database import get_db
from app.models.user import User
from app.api.users import get_current_user

router = APIRouter(prefix="/settings", tags=["Settings"])

@router.get("/", response_model=List[dict])
def list_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return [
        {"id": "dark-mode", "name": "Dark Mode", "value": True, "type": "toggle", "description": "Enable dark theme"},
        {"id": "notifications", "name": "Notifications", "value": True, "type": "toggle", "description": "Enable push notifications"},
        {"id": "theme", "name": "Theme", "value": "gradient", "type": "select", "options": ["light", "dark", "gradient"], "description": "Color theme"},
    ]

@router.patch("/{setting_id}", response_model=dict)
def update_setting(
    setting_id: str,
    update: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return {"success": True, "id": setting_id, **update}