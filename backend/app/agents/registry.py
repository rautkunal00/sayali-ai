from typing import Dict, List, Optional, Any
from .base import BaseAgent, AgentType, AgentState
from .llm_agent import LLMAgent
from app.providers.base import AIProvider

class AgentRegistry:
    
    _instance = None
    _agents: Dict[str, BaseAgent] = {}
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    @classmethod
    def register(cls, agent: BaseAgent) -> None:
        cls._agents[agent.name] = agent
    
    @classmethod
    def unregister(cls, name: str) -> bool:
        if name in cls._agents:
            del cls._agents[name]
            return True
        return False
    
    @classmethod
    def get(cls, name: str) -> Optional[BaseAgent]:
        return cls._agents.get(name)
    
    @classmethod
    def list_agents(cls) -> List[Dict[str, Any]]:
        return [agent.get_info() for agent in cls._agents.values()]
    
    @classmethod
    def get_by_capability(cls, capability: str) -> List[BaseAgent]:
        return [
            agent for agent in cls._agents.values()
            if capability in agent.capabilities
        ]
    
    @classmethod
    def clear(cls) -> None:
        cls._agents.clear()

def create_freellm_agent(
    name: str = "freellm-agent",
    provider: Optional[AIProvider] = None,
    **kwargs
) -> BaseAgent:
    if provider is None:
        from app.core.orchestrator import orchestrator
        provider = orchestrator.select_provider()
        if provider is None:
            raise ValueError("No AI provider available - configure FREELLM_API_KEY")
    
    return LLMAgent(
        name=name,
        provider=provider,
        **kwargs
    )