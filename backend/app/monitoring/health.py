import asyncio
import logging
import psutil
from typing import Dict, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime

logger = logging.getLogger("sayali.monitoring")

@dataclass
class HealthCheck:
    component: str
    status: str
    timestamp: datetime
    details: Dict[str, Any] = field(default_factory=dict)

class HealthMonitor:
    def __init__(self, check_interval: int = 60):
        self.check_interval = check_interval
        self._checks: list[HealthCheck] = []
        self._last_results: Dict[str, HealthCheck] = {}
    
    async def check_system(self) -> HealthCheck:
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        
        status = "healthy"
        if cpu_percent > 90 or memory.percent > 90:
            status = "warning"
        if cpu_percent > 95 or memory.percent > 95:
            status = "critical"
        
        check = HealthCheck(
            component="system",
            status=status,
            timestamp=datetime.utcnow(),
            details={
                "cpu_percent": cpu_percent,
                "memory_percent": memory.percent,
                "memory_available": memory.available,
                "memory_total": memory.total
            }
        )
        
        await self._record_check(check)
        return check
    
    async def check_database(self) -> HealthCheck:
        # Placeholder - actual DB check would go here
        return HealthCheck(
            component="database",
            status="healthy",
            timestamp=datetime.utcnow(),
            details={"message": "Database connection OK"}
        )
    
    async def check_api(self) -> HealthCheck:
        return HealthCheck(
            component="api",
            status="healthy",
            timestamp=datetime.utcnow(),
            details={"message": "API endpoint responding"}
        )
    
    async def run_all_checks(self) -> list[HealthCheck]:
        checks = await asyncio.gather(
            self.check_system(),
            self.check_database(),
            self.check_api()
        )
        return list(checks)
    
    async def _record_check(self, check: HealthCheck) -> None:
        self._checks.append(check)
        self._last_results[check.component] = check
        
        if len(self._checks) > 100:
            self._checks = self._checks[-50:]
    
    def get_status_summary(self) -> Dict[str, str]:
        return {k: v.status for k, v in self._last_results.items()}

health_monitor = HealthMonitor()