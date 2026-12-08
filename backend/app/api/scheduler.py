from typing import List, Dict, Any
from datetime import datetime
from fastapi import APIRouter
from app.scheduler.scheduler import scheduler, ScheduledTask
from app.monitoring.health import health_monitor

router = APIRouter()

@router.get("/scheduled")
async def list_scheduled_tasks():
    return {
        "tasks": [
            {
                "task_id": t.task_id,
                "name": t.name,
                "next_run": t.next_run.isoformat() if t.next_run else None,
                "is_active": t.is_active
            }
            for t in scheduler._tasks.values()
        ]
    }

@router.post("/scheduled")
async def create_scheduled_task(name: str, cron_expr: str):
    task_id = scheduler.schedule(name, cron_expr, lambda: None)
    return {"task_id": task_id, "status": "scheduled"}

@router.get("/health")
async def health_check():
    checks = await health_monitor.run_all_checks()
    statuses = [c.status for c in checks]
    
    if "critical" in statuses:
        overall = "unhealthy"
    elif "warning" in statuses:
        overall = "degraded"
    else:
        overall = "healthy"
    
    return {
        "overall": overall,
        "checks": [
            {"component": c.component, "status": c.status, "details": c.details}
            for c in checks
        ],
        "timestamp": datetime.utcnow().isoformat()
    }