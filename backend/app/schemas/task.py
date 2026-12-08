from typing import Optional, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict, field_serializer

class TaskCreate(BaseModel):
    description: str
    agent: Optional[str] = None
    model: Optional[str] = None
    requires_approval: bool = False
    priority: int = 0

class TaskUpdate(BaseModel):
    state: Optional[str] = None
    result: Optional[str] = None
    error: Optional[str] = None

class TaskResponse(BaseModel):
    id: str
    user_id: str
    description: str
    state: str
    steps: list
    assigned_agent: Optional[str]
    result: Optional[str]
    error: Optional[str]
    requires_approval: bool
    priority: int
    created_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
    
    @field_serializer('created_at', 'completed_at', 'updated_at', when_used='json')
    def serialize_datetime(self, value: Optional[datetime]) -> Optional[str]:
        if value is None:
            return None
        return value.isoformat()