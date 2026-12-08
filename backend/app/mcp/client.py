import httpx
from typing import Dict, Any, Optional
from dataclasses import dataclass
import logging

logger = logging.getLogger("sayali.mcp")

@dataclass
class MCPTool:
    name: str
    description: str
    input_schema: Dict[str, Any]

class MCPClient:
    def __init__(self, server_url: str):
        self.server_url = server_url
        self._tools: list[MCPTool] = []
    
    async def list_tools(self) -> list[MCPTool]:
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(f"{self.server_url}/tools")
                data = response.json()
                self._tools = [
                    MCPTool(
                        name=t["name"],
                        description=t["description"],
                        input_schema=t.get("inputSchema", {})
                    )
                    for t in data.get("tools", [])
                ]
                return self._tools
        except Exception as e:
            logger.error(f"Failed to list tools from MCP server: {e}")
            return []
    
    async def call_tool(self, name: str, arguments: Dict[str, Any]) -> Dict[str, Any]:
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.server_url}/tools/{name}",
                    json={"arguments": arguments},
                    timeout=30.0
                )
                return response.json()
        except Exception as e:
            logger.error(f"Failed to call MCP tool {name}: {e}")
            return {"error": str(e)}

class MCPRegistry:
    _instance = None
    _clients: Dict[str, MCPClient] = {}
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance
    
    def register_server(self, name: str, url: str) -> MCPClient:
        client = MCPClient(url)
        self._clients[name] = client
        return client
    
    def get_client(self, name: str) -> Optional[MCPClient]:
        return self._clients.get(name)
    
    def list_servers(self) -> list[str]:
        return list(self._clients.keys())

mcp_registry = MCPRegistry()