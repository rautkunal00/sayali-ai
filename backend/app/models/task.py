from datetime import datetime
from sqlalchemy import Column, String, Integer, Text, DateTime, Boolean, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Task(Base):
    __tablename__ = "tasks"

    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    description = Column(Text, nullable=False)
    state = Column(String, default="created")
    status_history = Column(JSON, default=list)
    steps = Column(JSON, default=list)
    current_step = Column(Integer, default=0)
    assigned_agent = Column(String, nullable=True)
    result = Column(Text, nullable=True)
    error = Column(Text, nullable=True)
    requires_approval = Column(Boolean, default=False)
    approval_status = Column(String, nullable=True)
    priority = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="tasks")
    
    def __repr__(self) -> str:
        return f"Task(id={self.id!r}, state={self.state!r})"