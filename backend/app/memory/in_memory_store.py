from typing import List, Dict, Any, Optional
from datetime import datetime
from .base_vector_store import BaseVectorStore

class InMemoryVectorStore(BaseVectorStore):
    
    def __init__(self):
        self._store: Dict[str, Dict[str, Any]] = {}
        self._available = True
    
    @property
    def is_available(self) -> bool:
        return self._available
    
    async def add(
        self,
        id: str,
        text: str,
        metadata: Optional[Dict[str, Any]] = None,
        **kwargs
    ) -> bool:
        self._store[id] = {
            "id": id,
            "document": text,
            "metadata": metadata or {},
            "created_at": datetime.utcnow().isoformat()
        }
        return True
    
    async def search(
        self,
        query: str,
        n_results: int = 5,
        filter: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        results = []
        for item in self._store.values():
            if filter:
                matches = all(
                    item.get("metadata", {}).get(k) == v
                    for k, v in filter.items()
                )
                if not matches:
                    continue
            results.append(item)
        return results[:n_results]
    
    async def get(self, id: str) -> Optional[Dict[str, Any]]:
        return self._store.get(id)
    
    async def delete(self, id: str) -> bool:
        if id in self._store:
            del self._store[id]
            return True
        return False
    
    async def list(self, limit: int = 100) -> List[Dict[str, Any]]:
        return list(self._store.values())[:limit]
    
    def clear(self) -> None:
        self._store.clear()