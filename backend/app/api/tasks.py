from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from sqlalchemy import select, and_
from app.database import get_db
from app.models.user import User
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskResponse, TaskUpdate
from app.api.users import get_current_user
from app.core.orchestrator import orchestrator
from app.core.task_engine import task_engine
from datetime import datetime
import uuid

router = APIRouter(prefix="/tasks", tags=["Tasks"])

@router.post("/", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    task_in: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task_id = str(uuid.uuid4())
    
    plan_state = "planned"
    plan_steps = []
    plan_error = None
    
    try:
        plan = orchestrator.plan_task_sync(
            description=task_in.description,
            user_id=current_user.id,
            model=task_in.model
        )
        plan_state = plan.state
        plan_steps = plan.steps
        plan_error = plan.error
    except Exception as e:
        plan_error = str(e)
    
    db_task = Task(
        id=task_id,
        user_id=current_user.id,
        description=task_in.description,
        state=plan_state,
        steps=plan_steps,
        assigned_agent=task_in.agent,
        requires_approval=task_in.requires_approval,
        priority=task_in.priority or 0
    )
    db_task.created_at = db_task.created_at or datetime.utcnow()
    
    if plan_error:
        db_task.error = plan_error
    
    db.add(db_task)
    db.commit()
    db.refresh(db_task)

    # Automatically submit for execution if no approval needed and planning succeeded
    if not db_task.requires_approval and db_task.state != "failed":
        task_engine.submit_task(db_task.id, current_user.id)

    return db_task

@router.post("/{task_id}/run", response_model=TaskResponse)
def run_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(
        and_(Task.id == task_id, Task.user_id == current_user.id)
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task.state in ("running", "completed"):
        raise HTTPException(status_code=400, detail=f"Task is already {task.state}")

    success = task_engine.submit_task(task.id, current_user.id)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to start task execution")
    
    db.refresh(task)
    return task

@router.post("/{task_id}/cancel", response_model=TaskResponse)
def cancel_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(
        and_(Task.id == task_id, Task.user_id == current_user.id)
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    success = task_engine.cancel_task(task.id)
    if not success:
        # If not running in engine, just update state if it's pending
        if task.state in ("created", "planned", "awaiting_approval"):
            task.state = "cancelled"
            db.commit()
            db.refresh(task)
        else:
            raise HTTPException(status_code=400, detail="Task is not running and cannot be cancelled")
    
    db.refresh(task)
    return task

@router.get("/", response_model=List[TaskResponse])
def list_tasks(
    skip: int = 0,
    limit: int = 20,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Task).filter(Task.user_id == current_user.id)
    
    if status:
        query = query.filter(Task.state == status)
    
    tasks = query.offset(skip).limit(limit).all()
    return tasks

@router.get("/stats", response_model=dict)
def task_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    total = db.query(Task).filter(Task.user_id == current_user.id).count()
    completed = db.query(Task).filter(
        and_(Task.user_id == current_user.id, Task.state == "completed")
    ).count()
    running = db.query(Task).filter(
        and_(Task.user_id == current_user.id, Task.state == "running")
    ).count()
    
    return {
        "total": total,
        "completed": completed,
        "running": running,
        "pending": total - completed - running
    }

@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(
        and_(Task.id == task_id, Task.user_id == current_user.id)
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return task

@router.patch("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: str,
    task_update: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(
        and_(Task.id == task_id, Task.user_id == current_user.id)
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    if task_update.state:
        task.state = task_update.state
    if task_update.result:
        task.result = task_update.result
    if task_update.error:
        task.error = task_update.error
    
    task.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(task)
    return task

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(
        and_(Task.id == task_id, Task.user_id == current_user.id)
    ).first()
    
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    db.delete(task)
    db.commit()
    return None