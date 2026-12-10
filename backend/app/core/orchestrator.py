from typing import List, Dict, Any, Optional
from dataclasses import dataclass, field
from datetime import datetime
from app.providers.base import AIProvider, Message, Role, ProviderRegistry, ProviderConfig
from app.providers.freellm import FreeLLMProvider
from app.providers.ollama import OllamaProvider
from app.config import settings

@dataclass
class TaskPlan:
    task_id: str
    description: str
    steps: List[Dict[str, Any]] = field(default_factory=list)
    dependencies: List[str] = field(default_factory=list)
    state: str = "created"
    created_at: datetime = field(default_factory=datetime.utcnow)
    updated_at: datetime = field(default_factory=datetime.utcnow)
    assigned_agent: Optional[str] = None
    result: Optional[str] = None
    error: Optional[str] = None

class Orchestrator:
    def __init__(self, providers: Optional[Dict[str, AIProvider]] = None):
        self.providers = providers or {}
        self.default_provider = "freellm"
        self._load_providers_from_config()
    
    def _load_providers_from_config(self) -> None:
        if settings.FREELLM_API_KEY:
            config = ProviderConfig(
                name="freellm",
                base_url=settings.FREELLM_BASE_URL,
                api_key=settings.FREELLM_API_KEY,
                model="gpt-4o-mini"
            )
            provider = FreeLLMProvider(config)
            self.providers["freellm"] = provider
            ProviderRegistry.register("freellm", provider, config)
        
        # Register Ollama if configured
        if settings.OLLAMA_BASE_URL:
            config = ProviderConfig(
                name="ollama",
                base_url=settings.OLLAMA_BASE_URL,
                api_key="",
                model=settings.OLLAMA_MODEL
            )
            provider = OllamaProvider(config)
            self.providers["ollama"] = provider
            ProviderRegistry.register("ollama", provider, config)
    
    def select_provider(
        self,
        task_complexity: str = "simple",
        privacy_required: bool = False,
        offline: bool = False
    ) -> Optional[AIProvider]:
        if offline:
            provider = self.providers.get("ollama")
            if provider:
                return provider
        
        if settings.FREELLM_API_KEY:
            return self.providers.get(self.default_provider)
        
        return None
    
    async def plan_task(
        self,
        description: str,
        user_id: str,
        model: Optional[str] = None
    ) -> TaskPlan:
        task_id = self._generate_id()
        
        provider = self.select_provider()
        if not provider:
            return TaskPlan(task_id=task_id, description=description, state="failed", error="No AI provider available - configure FREELLM_API_KEY")
        
        prompt = f"""
        Create a detailed execution plan for this task:
        Task: {description}
        
        Return a JSON object with:
        - task_id: unique identifier
        - description: original task
        - steps: array of execution steps
        - dependencies: any required tools/apis
        - estimated_complexity: low/medium/high
        
        Format: Valid JSON only.
        """
        
        messages = [
            Message(role=Role.SYSTEM, content="You are a task planning AI assistant."),
            Message(role=Role.USER, content=prompt)
        ]
        
        try:
            response = await provider.chat(
                messages=messages,
                model=model or self._get_default_model(),
                temperature=0.3
            )
            
            import json
            content = response.get("choices", [{}])[0].get("message", {}).get("content", "{}")
            plan_data = json.loads(content)
            
            return TaskPlan(
                task_id=task_id,
                description=description,
                steps=plan_data.get("steps", []),
                dependencies=plan_data.get("dependencies", []),
                state="planned"
            )
        except Exception as e:
            return TaskPlan(
                task_id=task_id,
                description=description,
                state="failed",
                error=str(e)
            )
    
    def plan_task_sync(
        self,
        description: str,
        user_id: str,
        model: Optional[str] = None
    ) -> TaskPlan:
        task_id = self._generate_id()
        
        provider = self.select_provider()
        if provider:
            try:
                import json
                from app.providers.base import Role
                messages = [
                    Message(role=Role.SYSTEM, content="You are a task planning AI assistant."),
                    Message(role=Role.USER, content=f"Create a detailed execution plan for: {description}")
                ]
                
                import asyncio
                response = asyncio.run(provider.chat(messages=messages, model=model or self._get_default_model(), temperature=0.3))
                
                content = response.get("choices", [{}])[0].get("message", {}).get("content", "{}")
                plan_data = json.loads(content)
                
                return TaskPlan(
                    task_id=task_id,
                    description=description,
                    steps=plan_data.get("steps", []),
                    dependencies=plan_data.get("dependencies", []),
                    state="planned"
                )
            except Exception as e:
                pass
        
        return TaskPlan(
            task_id=task_id,
            description=description,
            steps=[{"step": 1, "action": "create", "description": "Create task"}],
            dependencies=[],
            state="created"
        )
    
    def _generate_id(self) -> str:
        import uuid
        return str(uuid.uuid4())[:8]
    
    def _get_default_model(self) -> str:
        config = ProviderRegistry.get_config(self.default_provider)
        return config.model if config else "gpt-4o-mini"
    
    def list_available_providers(self) -> List[str]:
        return list(self.providers.keys())
    
    def get_provider_info(self, name: str) -> Optional[Dict[str, Any]]:
        config = ProviderRegistry.get_config(name)
        if config:
            return {
                "name": config.name,
                "base_url": config.base_url,
                "model": config.model,
                "max_tokens": config.max_tokens,
                "temperature": config.temperature
            }
        return None

orchestrator = Orchestrator()