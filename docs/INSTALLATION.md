# Installation Guide for Sayali AI

## Prerequisites
- Windows 11 (64-bit)
- Python 3.11
- Node.js v20+
- Rust toolchain (for Tauri desktop agent)

## Quick Start (Backend)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Web Dashboard

```bash
cd web-dashboard
npm install
npm run dev
```

## Desktop Agent (Tauri)

```bash
cd desktop-agent
npm install
npx tauri dev
```

## Mobile App (Expo)

```bash
cd mobile-app
npm install -g expo-cli
npx expo start
```

## Database Setup

```bash
# SQLite (development)
# Automatically created at backend/sayali.db

# PostgreSQL (production)
# Set DATABASE_URL environment variable
```

## Environment Variables

Create `.env` in root:
```
SECRET_KEY=your-secret-key
FREELLM_API_KEY=your-key
DATABASE_URL=sqlite:///./sayali.db
```

## Docker (Optional)

```bash
docker-compose up -d
```