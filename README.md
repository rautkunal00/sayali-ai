# SAYALI AI Ecosystem

## Overview

SAYALI (Smart Autonomous Yet Adaptive Learning Intelligence) is an advanced autonomous AI ecosystem capable of operating across Windows desktop, mobile, browser, and local/remote server environments.

## Architecture

```
SAYALI/
├── backend/           # Python FastAPI backend
│   ├── app/
│   │   ├── api/           # API routes
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   ├── core/          # Core business logic
│   │   ├── providers/     # AI provider adapters
│   │   └── utils/         # Utilities
│   └── tests/
│
├── web-dashboard/     # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── contexts/
│   │   └── utils/
│
├── desktop-agent/     # Tauri desktop application
│
├── mobile-app/        # React Native mobile app
│
├── skills/            # Plugin/skill system
│
└── docs/              # Documentation
```

## Technology Stack

### Backend
- Python 3.11
- FastAPI (async REST API)
- SQLAlchemy 2.0
- SQLite (local), PostgreSQL (production)
- HTTP Bearer JWT authentication

### Frontend
- React + TypeScript
- Vite build system
- Tailwind CSS
- Zustand (state management)
- Socket.IO (real-time)

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- pip

### Backend Setup

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\activate  # Windows
pip install -e .
```

### Web Dashboard Setup

```bash
cd web-dashboard
npm install
npm run dev
```

### Run Tests

```bash
cd backend
python -m pytest tests/ -v
```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login and get token

### Tasks
- `POST /api/v1/tasks` - Create new task
- `GET /api/v1/tasks` - List tasks
- `GET /api/v1/tasks/{id}` - Get specific task
- `PATCH /api/v1/tasks/{id}` - Update task
- `DELETE /api/v1/tasks/{id}` - Delete task

## Configuration

Set environment variables in `.env`:
- `SECRET_KEY` - JWT secret key
- `FREELLM_API_KEY` - FreeLLM API key
- `FREELLM_BASE_URL` - FreeLLM API base URL
- `DATABASE_URL` - Database connection URL

## License

MIT License