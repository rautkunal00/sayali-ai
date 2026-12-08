from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum

class AgentType(Enum):
    LLM = "llm"
    WORKFLOW = "workflow"
    SYSTEM = "system"
    TOOL = "tool"

class AgentState(Enum):
    IDLE = "idle"
    RUNNING = "running"
    ERROR = "error"
    COMPLETED = "completed"

@dataclass
class TaskResult:
    success: bool
    output: Any
    error: Optional[str] = None
    duration_ms: float = 0.0
    metadata: Dict[str, Any] = field(default_factory=dict)

class BaseAgent(ABC):
    
    def __init__(
        self,
        name: str,
        agent_type: AgentType,
        capabilities: List[str],
        system_prompt: str = "",
        max_tokens: int = 4000,
        temperature: float = 0.7,
        timeout: int = 300
    ):
        self.name = name
        self.agent_type = agent_type
        self.capabilities = capabilities
        self.system_prompt = system_prompt
        self.max_tokens = max_tokens
        self.temperature = temperature
        self.timeout = timeout
        self.state = AgentState.IDLE
        self.current_task_id: Optional[str] = None
        self.last_active: Optional[datetime] = None
        self._task_history: List[Dict[str, Any]] = []
    
    @property
    def is_online(self) -> bool:
        return self.state != AgentState.ERROR
    
    @abstractmethod
    async def execute(
        self,
        task_description: str,
        task_id: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None,
        **kwargs
    ) -> TaskResult:
        pass
    
    @abstractmethod
    async def validate_task(self, task_description: str) -> bool:
        pass
    
    async def prepare_context(
        self,
        user_id: str,
        task_description: str
    ) -> Dict[str, Any]:
        return {
            "user_id": user_id,
            "task_description": task_description,
            "timestamp": datetime.utcnow().isoformat(),
            "agent_name": self.name,
            "system_prompt": self.system_prompt
        }
    
    async def update_state(self, state: AgentState, task_id: Optional[str] = None):
        self.state = state
        self.current_task_id = task_id
        self.last_active = datetime.utcnow()
        
        self._task_history.append({
            "task_id": task_id,
            "state": state.value,
            "timestamp": datetime.utcnow().isoformat()
        })
    
    async def get_info(self) -> Dict[str, Any]:
        return {
            "id": self.name,
            "name": self.name,
            "type": self.agent_type.value,
            "status": self.state.value,
            "capabilities": self.capabilities,
            "last_active": self.last_active.isoformat() if self.last_active else None,
            "current_task": self.current_task_id
        }
    
    def get_capability_string(self) -> str:
        return ", ".join(self.capabilities)

    async def execute_with_retry(
        self,
        task_description: str,
        task_id: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None,
        max_retries: int = 3,
        retry_delay: float = 1.0,
        **kwargs
    ) -> TaskResult:
        import asyncio
        
        last_error = None
        for attempt in range(max_retries):
            try:
                await self.update_state(AgentState.RUNNING, task_id)
                result = await self.execute(
                    task_description=task_description,
                    task_id=task_id,
                    context=context,
                    **kwargs
                )
                await self.update_state(
                    AgentState.COMPLETED if result.success else AgentState.ERROR,
                    task_id
                )
                return result
            except Exception as e:
                last_error = e
                if attempt < max_retries - 1:
                    await asyncio.sleep(retry_delay * (attempt + 1))
        
        await self.update_state(AgentState.ERROR, task_id)
        return TaskResult(
            success=False,
            output=None,
            error=str(last_error) if last_error else "Unknown error",
            metadata={"attempts": max_retries}
        )