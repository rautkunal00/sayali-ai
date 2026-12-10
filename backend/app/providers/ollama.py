import httpx
from typing import List, Dict, Any, Optional
from app.providers.base import AIProvider, Message, ProviderRegistry

class OllamaProvider(AIProvider):
    def __init__(self, config):
        self.config = config
        self.client = httpx.AsyncClient(
            base_url=config.base_url,
            headers={"Content-Type": "application/json"},
            timeout=120.0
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
            payload["num_predict"] = max_tokens
        
        response = await self.client.post("/api/chat", json=payload)
        response.raise_for_status()
        data = response.json()
        
        # Convert Ollama response format to OpenAI-compatible format
        return {
            "choices": [{
                "message": {
                    "role": "assistant",
                    "content": data.get("message", {}).get("content", "")
                }
            }],
            "model": data.get("model", model or self.config.model)
        }
    
    async def health_check(self) -> bool:
        try:
            response = await self.client.get("/api/tags")
            return response.status_code == 200
        except Exception:
            return False
    
    def get_available_models(self) -> List[str]:
        return [self.config.model]