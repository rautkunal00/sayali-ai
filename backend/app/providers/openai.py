import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import AIProvider, Message, ChatCompletion, ProviderRegistry, Role

class OpenAICompatibleProvider(AIProvider):
    def __init__(self, config):
        self.config = config
        self.client = httpx.AsyncClient(
            base_url=config.base_url,
            headers={
                "Authorization": f"Bearer {config.api_key}",
                "Content-Type": "application/json"
            },
            timeout=60.0
        )
    
    async def chat(
        self,
        messages: List[Message],
        model: Optional[str] = None,
        stream: bool = False,
        temperature: float = 0.7,
        max_tokens: Optional[int] = None
    ) -> Any:
        payload = {
            "model": model or self.config.model,
            "messages": [{"role": m.role.value, "content": m.content} for m in messages],
            "temperature": temperature,
            "stream": stream
        }
        if max_tokens:
            payload["max_tokens"] = max_tokens
        
        response = await self.client.post("/chat/completions", json=payload)
        response.raise_for_status()
        return response.json()
    
    async def health_check(self) -> bool:
        try:
            response = await self.client.get("/models")
            return response.status_code == 200
        except Exception:
            return False
    
    async def get_available_models(self) -> List[str]:
        response = await self.client.get("/models")
        if response.status_code == 200:
            return [m["id"] for m in response.json().get("data", [])]
        return []