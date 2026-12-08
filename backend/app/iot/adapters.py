import asyncio
import logging
from typing import Optional, Dict, Any, List
from dataclasses import dataclass
from abc import ABC, abstractmethod

logger = logging.getLogger("sayali.iot")

@dataclass
class DeviceState:
    device_id: str
    name: str
    status: str
    last_seen: str
    attributes: Dict[str, Any]

class BaseIoTAdapter:
    @property
    @abstractmethod
    def device_type(self) -> str:
        pass
    
    @abstractmethod
    async def connect(self) -> bool:
        pass
    
    @abstractmethod
    async def disconnect(self) -> None:
        pass
    
    @abstractmethod
    async def get_devices(self) -> List[DeviceState]:
        pass
    
    @abstractmethod
    async def call_service(self, device_id: str, service: str, data: Optional[Dict] = None) -> Any:
        pass

# Concrete adapters
class MQTTAdapter(BaseIoTAdapter):
    def __init__(self, broker_url: str, username: Optional[str] = None):
        self.broker_url = broker_url
        self.username = username
    
    @property
    def device_type(self) -> str:
        return "mqtt"
    
    async def connect(self) -> bool:
        return True
    
    async def disconnect(self) -> None:
        pass
    
    async def get_devices(self) -> List[DeviceState]:
        return []
    
    async def call_service(self, device_id: str, service: str, data: Optional[Dict] = None) -> Any:
        return {}

class HomeAssistantAdapter(BaseIoTAdapter):
    def __init__(self, ha_url: str, token: str):
        self.ha_url = ha_url
        self.token = token
    
    @property
    def device_type(self) -> str:
        return "homeassistant"
    
    async def connect(self) -> bool:
        return True
    
    async def disconnect(self) -> None:
        pass
    
    async def get_devices(self) -> List[DeviceState]:
        return []
    
    async def call_service(self, device_id: str, service: str, data: Optional[Dict] = None) -> Any:
        return {}