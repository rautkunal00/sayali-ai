from typing import List, Dict, Any, Optional
from datetime import datetime
from .base_vector_store import BaseVectorStore

class ChromaVectorStore(BaseVectorStore):
    
    def __init__(
        self,
        collection_name: str = "sayali_memory",
        persist_directory: str = "./chroma_db",
        embedding_model: str = "text-embedding-3-small"
    ):
        try:
            import chromadb
            from chromadb.utils import embedding_functions
            
            self.client = chromadb.PersistentClient(path=persist_directory)
            self.embedding_function = embedding_functions.SentenceTransformerEmbeddingFunction(
                model_name=embedding_model
            )
            
            try:
                self.collection = self.client.get_collection(
                    name=collection_name,
                    embedding_function=self.embedding_function
                )
            except Exception:
                self.collection = self.client.create_collection(
                    name=collection_name,
                    embedding_function=self.embedding_function
                )
            
            self._available = True
        except ImportError:
            self._available = False
            self.client = None
            self.collection = None
    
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
        if not self._available:
            return False
        
        self.collection.upsert(
            ids=[id],
            documents=[text],
            metadatas=[metadata or {}]
        )
        return True
    
    async def search(
        self,
        query: str,
        n_results: int = 5,
        filter: Optional[Dict[str, Any]] = None
    ) -> List[Dict[str, Any]]:
        if not self._available:
            return []
        
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results,
            where=filter
        )
        
        items = []
        for i in range(len(results["ids"][0])):
            items.append({
                "id": results["ids"][0][i],
                "document": results["documents"][0][i],
                "metadata": results["metadatas"][0][i],
                "distance": results["distances"][0][i]
            })
        
        return items
    
    async def get(self, id: str) -> Optional[Dict[str, Any]]:
        if not self._available:
            return None
        
        results = self.collection.get(ids=[id])
        if results["documents"]:
            return {
                "id": results["ids"][0],
                "document": results["documents"][0],
                "metadata": results["metadatas"][0]
            }
        return None
    
    async def delete(self, id: str) -> bool:
        if not self._available:
            return False
        
        self.collection.delete(ids=[id])
        return True
    
    async def list(self, limit: int = 100) -> List[Dict[str, Any]]:
        if not self._available:
            return []
        
        results = self.collection.get(limit=limit)
        return [
            {
                "id": id,
                "document": doc,
                "metadata": meta
            }
            for id, doc, meta in zip(results["ids"], results["documents"], results["metadatas"])
        ]