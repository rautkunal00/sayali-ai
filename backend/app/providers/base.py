from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from enum import Enum

class Role(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"

@dataclass
class Message:
    role: Role
    content: str

@dataclass
class ChatCompletion:
    id: str
    model: str
    created_at: int
    choices: List[Dict[str, Any]]
    usage: Dict[str, int]

@dataclass
class ProviderConfig:
    name: str
    base_url: str
    api_key: str
    model: str
    max_tokens: Optional[int] = None
    temperature: float = 0.7

class AIProvider(ABC):
    
    @abstractmethod
    async def chat(
        self,
        messages: List[Message],
        model: Optional[str] = None,
        stream: bool = False,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None
    ) -> Any:
        pass
    
    @abstractmethod
    async def health_check(self) -> bool:
        pass
    
    @abstractmethod
    def get_available_models(self) -> List[str]:
        pass

class ProviderRegistry:
    _providers: Dict[str, AIProvider] = {}
    _config: Dict[str, ProviderConfig] = {}
    
    @classmethod
    def register(cls, name: str, provider: AIProvider, config: ProviderConfig):
        cls._providers[name] = provider
        cls._config[name] = config
    
    @classmethod
    def get_provider(cls, name: str) -> Optional[AIProvider]:
        return cls._providers.get(name)
    
    @classmethod
    def get_config(cls, name: str) -> Optional[ProviderConfig]:
        return cls._config.get(name)
    
    @classmethod
    def list_providers(cls) -> List[str]:
        return list(cls._providers.keys())