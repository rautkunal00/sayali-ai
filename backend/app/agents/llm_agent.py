from typing import List, Dict, Any, Optional
from .base import BaseAgent, AgentType, AgentState, TaskResult
from app.providers.base import AIProvider, Role, Message
from datetime import datetime
import time

class LLMAgent(BaseAgent):
    
    def __init__(
        self,
        name: str,
        provider: AIProvider,
        model: str = "gpt-4o-mini",
        system_prompt: str = "You are a helpful AI assistant.",
        max_tokens: int = 4000,
        temperature: float = 0.7,
        tools: Optional[List[Dict[str, Any]]] = None
    ):
        capabilities = ["text-generation", "planning"]
        if tools:
            capabilities.extend([t.get("type", "tool") for t in tools])
        
        super().__init__(
            name=name,
            agent_type=AgentType.LLM,
            capabilities=capabilities,
            system_prompt=system_prompt,
            max_tokens=max_tokens,
            temperature=temperature
        )
        
        self.provider = provider
        self.model = model
        self.tools = tools or []
    
    async def execute(
        self,
        task_description: str,
        task_id: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None,
        **kwargs
    ) -> TaskResult:
        start_time = time.time()
        
        messages = [
            Message(role=Role.SYSTEM, content=self.system_prompt),
            Message(role=Role.USER, content=task_description)
        ]
        
        if context:
            if "additional_context" in context:
                messages.append(
                    Message(role=Role.SYSTEM, content=f"Context: {context['additional_context']}")
                )
        
        try:
            # Prepare chat parameters
            chat_params = {
                "messages": messages,
                "model": kwargs.get("model", self.model),
                "max_tokens": kwargs.get("max_tokens", self.max_tokens),
                "temperature": kwargs.get("temperature", self.temperature),
            }
            
            # Only add tools if provider supports it
            if kwargs.get("use_tools", True) and self.tools:
                # Check if provider supports tools parameter
                import inspect
                sig = inspect.signature(self.provider.chat)
                if 'tools' in sig.parameters:
                    chat_params["tools"] = self.tools
            
            response = await self.provider.chat(**chat_params)
            
            content = response.get("choices", [{}])[0].get("message", {}).get("content", "")
            
            duration_ms = (time.time() - start_time) * 1000
            
            return TaskResult(
                success=True,
                output=content,
                duration_ms=duration_ms,
                metadata={
                    "model": self.model,
                    "finish_reason": response.get("choices", [{}])[0].get("finish_reason"),
                    "usage": response.get("usage", {})
                }
            )
        except Exception as e:
            duration_ms = (time.time() - start_time) * 1000
            return TaskResult(
                success=False,
                output=None,
                error=str(e),
                duration_ms=duration_ms
            )
    
    async def validate_task(self, task_description: str) -> bool:
        return len(task_description.strip()) > 0
    
    async def plan_task(
        self,
        task_description: str,
        task_id: Optional[str] = None,
        **kwargs
    ) -> TaskResult:
        plan_prompt = f"""
Create a detailed execution plan for this task:

Task: {task_description}

Return a JSON object with:
- task_id: unique identifier
- description: original task
- steps: array of execution steps with step number, action, and description
- dependencies: any required tools/apis
- estimated_complexity: low/medium/high

Format: Valid JSON only.
"""
        return await self.execute(
            task_description=plan_prompt,
            task_id=task_id,
            **kwargs
        )