# SAYALI Agent Framework

## Overview

The SAYALI Agent Framework provides a modular, extensible system for building AI-powered agents with skill plugins, proactive intelligence, and multi-modal capabilities.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Agent Manager                          │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │   Scheduler │  │  Health Mgr │  │   Monitor   │        │
│  └─────────────┘  └─────────────┘  └─────────────┘        │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                     Agent Instance                           │
│  ┌────────────────────────────────────────────────────────┐│
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐         ││
│  │  │  Memory  │  │  Skills  │  │  Provider    │         ││
│  │  │ (Chroma) │  │ Registry │  │  Router      │         ││
│  │  └──────────┘  └──────────┘  └──────────────┘         ││
│  │  ┌──────────┐  ┌──────────┐  ┌──────────────┐         ││
│  │  │  Voice   │  │  Vision  │  │  Scheduler   │         ││
│  │  │ (Whisper)│  │  (EasyOCR)│  │              │         ││
│  │  └──────────┘  └──────────┘  └──────────────┘         ││
│  └────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

## Agent Types

### BaseAgent

The abstract base class all agents inherit from:

```python
from app.agents.base import BaseAgent

class MyAgent(BaseAgent):
    def __init__(self, name: str, capabilities: List[str]):
        super().__init__(name, capabilities)
    
    async def execute(self, task: Task) -> TaskResult:
        # Implement agent logic
        pass
```

### LLMAgent

AI-powered agent with provider support:

```python
from app.agents.llm_agent import LLMAgent
from app.providers.registry import ProviderRegistry

agent = LLMAgent(
    name="research-agent",
    system_prompt="You are a research assistant...",
    provider=ProviderRegistry.get("openai"),
    tools=[search_tool, summarize_tool]
)
```

### OrchestratorAgent

Manages multiple agents:

```python
from app.agents.registry import AgentRegistry
from app.core.orchestrator import Orchestrator

registry = AgentRegistry()
orchestrator = Orchestrator(registry)

result = await orchestrator.route_task(task)
```

## Task Execution

### Task Model

```python
from app.models.task import Task

task = Task(
    id="task-123",
    agent="research-agent",
    status="pending",
    input_data={"query": "explain quantum computing"},
    priority=1,
    timeout=300
)
```

### Task States

- `pending` - Awaiting execution
- `running` - Currently executing
- `completed` - Finished successfully
- `failed` - Error occurred
- `approved` - Awaiting user approval
- `cancelled` - User cancelled

### Task Engine

```python
from app.core.task_engine import TaskExecutionEngine

engine = TaskExecutionEngine(db_session)
task = await engine.create_task(agent="web-agent", data={...})
result = await engine.execute(task)
```

## Memory System

### Vector Store (ChromaDB)

```python
from app.memory.chroma_store import ChromaVectorStore

store = ChromaVectorStore(
    collection_name="conversation_memory",
    persist_directory="./chroma_db"
)

await store.add(id="msg-1", text="Hello, how are you?", metadata={"role": "user"})
results = await store.search("greeting", n_results=5)
```

### In-Memory Store

```python
from app.memory.in_memory_store import InMemoryVectorStore

store = InMemoryVectorStore()
```

### RAG Pipeline

```python
from app.memory.rag import RAGPipeline

rag = RAGPipeline(
    vector_store=store,
    provider=llm_provider
)

response = await rag.query("What did we discuss about Kubernetes?")
```

## Skills System

### Skill Registry

```python
from app.skills.registry import SkillRegistry

registry = SkillRegistry()
registry.register("search", search_skill_impl)
registry.register("calculator", calculator_skill_impl)

skills = registry.list_available()
skill = registry.get("search")
```

### Skill Loader

```python
from app.skills.loader import SkillLoader

loader = SkillLoader(skills_dir="/path/to/skills")
skills = loader.load_all()
```

### Skill Definition

```python
from app.skills.base import Skill

class SearchSkill(Skill):
    name = "search"
    description = "Web search capability"
    parameters: SearchParams
    
    async def execute(self) -> SearchResult:
        # Implementation
        pass
```

## Voice & Multimodal

### Speech-to-Text (Whisper)

```python
from app.voice.whisper import WhisperSTT

stt = WhisperSTT(model="small")
text = await stt.transcribe("audio.mp3")
```

### Text-to-Speech (Piper)

```python
from app.voice.piper import PiperTTS

tts = PiperTTS(model="en_US-lessac-medium")
await tts.speak("Hello, world!")
```

### Wake Word Detection

```python
from app.audio.wake_word import WakeWordDetector

detector = WakeWordDetector(
    model_path="models/porcupine/kitten_android.ppn"
)

if await detector.detect(audio_chunk):
    print("Wake word detected!")
```

### Vision (OCR)

```python
from app.vision.easyocr import EasyOCRProcessor

ocr = EasyOCRProcessor(languages=["en", "es"])
text = await ocr.process_image("screenshot.png")
```

## IoT Integrations

### MQTT Adapter

```python
from app.iot.adapters import MQTTAdapter

mqtt = MQTTAdapter(
    host="mqtt.local",
    port=1883,
    username="user",
    password="pass"
)

await mqtt.publish("home/lights/kitchen", "ON")
```

### Home Assistant Adapter

```python
from app.iot.adapters import HomeAssistantAdapter

ha = HomeAssistantAdapter(
    url="http://homeassistant.local:8123",
    token="long_lived_token"
)

entities = await ha.get_entities()
await ha.call_service("light.turn_on", entity_id="light.living_room")
```

## MCP (Model Context Protocol) Support

```python
from app.mcp.client import MCPClient

client = MCPClient()
tools = await client.discover_tools("mcp-server-math")

result = await client.call_tool("add", {"a": 5, "b": 3})
```

## Proactive Intelligence

### Scheduler

```python
from app.scheduler.scheduler import TaskScheduler

scheduler = TaskScheduler()

@scheduler.scheduled(cron="0 9 * * 1")  # Every Monday at 9 AM
async def weekly_report():
    await generate_weekly_report()

await scheduler.start()
```

### Health Monitoring

```python
from app.monitoring.health import HealthMonitor

monitor = HealthMonitor()

health_check = await monitor.check(
    name="memory",
    check_fn=lambda: len(store.list()) > 0
)

if not health_check.healthy:
    await monitor.notify("Memory check failed")
```

## API Endpoints

### Agent Management
- `POST /api/v1/agents` - Create agent
- `GET /api/v1/agents` - List agents
- `GET /api/v1/agents/{id}` - Get agent
- `DELETE /api/v1/agents/{id}` - Delete agent

### Task Execution
- `POST /api/v1/tasks` - Create task
- `GET /api/v1/tasks` - List tasks
- `GET /api/v1/tasks/{id}` - Get task result
- `POST /api/v1/tasks/{id}/cancel` - Cancel task

### Voice Endpoints
- `POST /api/v1/voice/transcribe` - STT
- `POST /api/v1/voice/speak` - TTS

### Vision Endpoints
- `POST /api/v1/vision/ocr` - OCR on image

### Skill Registry
- `GET /api/v1/skills` - List skills
- `POST /api/v1/skills/register` - Register skill

## Configuration

Environment variables:

```env
# Agent Settings
SAYALI_DEFAULT_MODEL=gpt-4o
SAYALI_MAX_TOKENS=4000
SAYALI_TEMPERATURE=0.7

# ChromaDB
CHROMA_PERSIST_DIRECTORY=./chroma_db

# Voice
WHISPER_MODEL=small
PIPER_MODEL_PATH=./models/piper

# Scheduler
SCHEDULE_CRON=0 */6 * * *

# Security
JWT_SECRET_KEY=your-secret-key
JWT_ALGORITHM=HS256
```

## Development

### Adding a New Agent

1. Create the agent class in `backend/app/agents/`:
```python
from app.agents.base import BaseAgent

class MyCustomAgent(BaseAgent):
    def __init__(self):
        super().__init__("my-custom", ["capability1", "capability2"])
```

2. Register in `backend/app/agents/registry.py`:
```python
AGENT_REGISTRY = {
    "my-custom": MyCustomAgent,
}
```

3. Add API endpoints in `backend/app/api/agents.py`

### Adding a Skill

1. Create skill in `skills/` directory:
```
skills/my_skill/
├── __init__.py
├── skill.py
└── pyproject.toml
```

2. Register in skill loader

### Adding a Provider

1. Implement in `backend/app/providers/`:
```python
from app.providers.base import AIProvider

class MyModelProvider(AIProvider):
    async def generate(self, prompt: str, params: GenerationParams):
        # Implementation
        pass
```

3. Register in `backend/app/providers/registry.py`

## Testing

```bash
# Unit tests
pytest tests/unit/ -v

# Integration tests
pytest tests/integration/ -v

# Coverage
pytest --cov=app --cov-report=html
```

## Security Considerations

- All agents run with user-scoped permissions
- High-risk operations require approval
- Skills run in isolated subprocess processes
- API endpoints require JWT authentication
- Database queries use parameterized statements