from abc import ABC, abstractmethod
from typing import Dict, Any, Optional, List
from dataclasses import dataclass, field
from datetime import datetime
import inspect
import importlib.util
import os
import logging

logger = logging.getLogger("sayali.skills")

@dataclass
class SkillMetadata:
    name: str
    version: str
    description: str
    author: str
    capabilities: List[str]
    permissions: List[str]
    entry_point: str
    config_schema: Dict[str, Any] = field(default_factory=dict)

class BaseSkill(ABC):
    metadata: SkillMetadata
    _initialized: bool = False
    
    @abstractmethod
    async def execute(self, task_description: str, context: Optional[Dict[str, Any]] = None) -> Any:
        pass
    
    def initialize(self, config: Optional[Dict[str, Any]] = None) -> None:
        self._initialized = True

class SkillNotFoundError(Exception):
    pass

class SkillRegistry:
    _instance = None
    _skills: Dict[str, BaseSkill] = {}
    _metadata: Dict[str, SkillMetadata] = {}
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def register(self, name: str, skill: BaseSkill) -> None:
        self._skills[name] = skill
        self._metadata[name] = skill.metadata
        logger.info(f"Registered skill: {name}")
    
    def get(self, name: str) -> Optional[BaseSkill]:
        return self._skills.get(name)
    
    def list_skills(self) -> List[str]:
        return list(self._skills.keys())
    
    def get_metadata(self, name: str) -> Optional[SkillMetadata]:
        return self._metadata.get(name)
    
    def is_registered(self, name: str) -> bool:
        return name in self._skills

skill_registry = SkillRegistry()