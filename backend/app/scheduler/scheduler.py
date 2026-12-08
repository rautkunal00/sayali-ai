import asyncio
import logging
from typing import Callable, Any, Dict, Optional
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import uuid

logger = logging.getLogger("sayali.scheduler")

@dataclass
class ScheduledTask:
    task_id: str
    name: str
    cron_expression: str
    callback: Callable
    last_run: Optional[datetime] = None
    next_run: Optional[datetime] = None
    is_active: bool = True
    metadata: Dict[str, Any] = field(default_factory=dict)

class Scheduler:
    def __init__(self):
        self._tasks: Dict[str, ScheduledTask] = {}
        self._loop: Optional[asyncio.AbstractEventLoop] = None
    
    def schedule(self, name: str, cron_expr: str, callback: Callable, **kwargs) -> str:
        task_id = str(uuid.uuid4())[:8]
        task = ScheduledTask(
            task_id=task_id,
            name=name,
            cron_expression=cron_expr,
            callback=callback,
            metadata=kwargs
        )
        self._tasks[task_id] = task
        logger.info(f"Scheduled task '{name}' with ID {task_id}")
        return task_id
    
    def cancel(self, task_id: str) -> bool:
        if task_id in self._tasks:
            self._tasks[task_id].is_active = False
            logger.info(f"Cancelled task {task_id}")
            return True
        return False
    
    def get_due_tasks(self) -> list[ScheduledTask]:
        now = datetime.utcnow()
        return [
            t for t in self._tasks.values()
            if t.is_active and t.next_run and t.next_run <= now
        ]
    
    def set_next_run(self, task_id: str, next_time: datetime) -> None:
        if task_id in self._tasks:
            self._tasks[task_id].next_run = next_time

scheduler = Scheduler()