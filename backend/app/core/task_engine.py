import asyncio
import logging
from datetime import datetime
from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.task import Task
from app.agents.registry import AgentRegistry
from app.agents.base import TaskResult

logger = logging.getLogger("sayali.task_engine")

class TaskExecutionEngine:
    
    def __init__(self):
        self._running_tasks: Dict[str, asyncio.Task] = {}
        self._loop: Optional[asyncio.AbstractEventLoop] = None
        
    def _get_loop(self) -> asyncio.AbstractEventLoop:
        if self._loop is None:
            self._loop = asyncio.new_event_loop()
            asyncio.set_event_loop(self._loop)
        return self._loop
        
    def submit_task(self, task_id: str, user_id: str) -> bool:
        if task_id in self._running_tasks:
            logger.warning(f"Task {task_id} is already executing.")
            return False
            
        loop = self._get_loop()
        task_coro = loop.create_task(self._execute_task_pipeline(task_id, user_id))
        self._running_tasks[task_id] = task_coro
        task_coro.add_done_callback(lambda _: self._running_tasks.pop(task_id, None))
        return True

    def cancel_task(self, task_id: str) -> bool:
        running_coro = self._running_tasks.get(task_id)
        if running_coro and not running_coro.done():
            running_coro.cancel()
            self._update_task_state(task_id, "cancelled", error="Cancelled by user")
            return True
        return False

    async def _execute_task_pipeline(self, task_id: str, user_id: str) -> None:
        db: Session = SessionLocal()
        try:
            db_task = db.query(Task).filter(Task.id == task_id, Task.user_id == user_id).first()
            if not db_task:
                logger.error(f"Task {task_id} not found in database.")
                return

            if db_task.requires_approval and db_task.approval_status != "approved":
                self._update_task_state_db(db, db_task, "awaiting_approval")
                return

            self._update_task_state_db(db, db_task, "running")
            
            agent_name = db_task.assigned_agent or "freellm-agent"
            agent = AgentRegistry.get(agent_name)
            
            if not agent:
                # Attempt to fallback/create agent
                from app.agents.registry import create_freellm_agent
                try:
                    agent = create_freellm_agent(name=agent_name)
                    AgentRegistry.register(agent)
                except Exception as e:
                    self._update_task_state_db(db, db_task, "failed", error=f"Agent '{agent_name}' unavailable: {str(e)}")
                    return

            steps = db_task.steps or []
            if not steps:
                # Direct execution
                result: TaskResult = await agent.execute_with_retry(
                    task_description=db_task.description,
                    task_id=task_id
                )
                if result.success:
                    self._update_task_state_db(db, db_task, "completed", result=str(result.output))
                else:
                    self._update_task_state_db(db, db_task, "failed", error=result.error)
            else:
                # Step-by-step execution
                for idx, step in enumerate(steps[db_task.current_step:], start=db_task.current_step):
                    db_task.current_step = idx
                    db.commit()

                    step_desc = step.get("description", str(step))
                    result: TaskResult = await agent.execute_with_retry(
                        task_description=step_desc,
                        task_id=f"{task_id}-step-{idx}"
                    )

                    if not result.success:
                        self._update_task_state_db(
                            db, db_task, "failed",
                            error=f"Step {idx + 1} failed: {result.error}"
                        )
                        return
                
                self._update_task_state_db(db, db_task, "completed", result="All steps executed successfully.")

        except asyncio.CancelledError:
            logger.info(f"Task {task_id} execution cancelled.")
        except Exception as e:
            logger.exception(f"Unhandled exception executing task {task_id}: {e}")
            self._update_task_state(task_id, "failed", error=str(e))
        finally:
            db.close()

    def _update_task_state(self, task_id: str, state: str, result: Optional[str] = None, error: Optional[str] = None) -> None:
        db: Session = SessionLocal()
        try:
            db_task = db.query(Task).filter(Task.id == task_id).first()
            if db_task:
                self._update_task_state_db(db, db_task, state, result, error)
        finally:
            db.close()

    def _update_task_state_db(
        self,
        db: Session,
        db_task: Task,
        state: str,
        result: Optional[str] = None,
        error: Optional[str] = None
    ) -> None:
        db_task.state = state
        db_task.updated_at = datetime.utcnow()
        if result is not None:
            db_task.result = result
        if error is not None:
            db_task.error = error
        if state in ("completed", "failed", "cancelled"):
            db_task.completed_at = datetime.utcnow()

        history = list(db_task.status_history or [])
        history.append({
            "state": state,
            "timestamp": datetime.utcnow().isoformat(),
            "error": error
        })
        db_task.status_history = history

        db.commit()

    def get_task_state(self, task_id: str) -> Optional[Dict[str, Any]]:
        db: Session = SessionLocal()
        try:
            db_task = db.query(Task).filter(Task.id == task_id).first()
            if db_task:
                return {
                    "task_id": db_task.id,
                    "state": db_task.state,
                    "progress": db_task.current_step + 1 if db_task.steps else 0,
                    "result": db_task.result,
                    "error": db_task.error,
                    "updated_at": db_task.updated_at.isoformat() if db_task.updated_at else None,
                }
            return None
        except Exception as e:
            logger.error(f"Error getting task state: {e}")
            return None
        finally:
            db.close()

task_engine = TaskExecutionEngine()
