from typing import List, Dict, Any, Optional
from .base_vector_store import BaseVectorStore
from .chroma_store import ChromaVectorStore
from .in_memory_store import InMemoryVectorStore

_vector_store: Optional[BaseVectorStore] = None

def get_vector_store(use_chroma: bool = True) -> BaseVectorStore:
    global _vector_store
    if _vector_store is None:
        if use_chroma:
            _vector_store = ChromaVectorStore()
        else:
            _vector_store = InMemoryVectorStore()
    return _vector_store

def set_vector_store(store: BaseVectorStore) -> None:
    global _vector_store
    _vector_store = store

__all__ = ["BaseVectorStore", "ChromaVectorStore", "InMemoryVectorStore", "get_vector_store"]