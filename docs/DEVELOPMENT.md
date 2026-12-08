# Development Guide

## Project Structure
```
C:\Sayali AI\
├── backend/           # Python FastAPI backend
├── web-dashboard/   # React + TypeScript frontend
├── desktop-agent/   # Tauri Rust desktop app
├── mobile-app/       # React Native Expo mobile app
├── skills/           # Plugin/skill system
├── docs/            # Documentation
│   ├── agent.md      # Agent framework guide
│   ├── development.md # This file
│   ├── installation.md
│   ├── security_audit.md
│   ├── performance_tuning.md
│   └── release_packaging.md
└── scripts/         # Setup and deployment scripts
```

## Documentation
- **[Agent Framework](./agent.md)** - Complete agent development guide
- **[Installation](./installation.md)** - Setup instructions
- **[Security Audit](./security_audit.md)** - Security checklists
- **[Performance Tuning](./performance_tuning.md)** - Optimization guide
- **[Release Packaging](./release_packaging.md)** - Distribution process
- **[Tauri Windows Limitations](./tauri_windows_limits.md)** - Tauri build requirements and known issues

## Development Commands

### Backend
```bash
# Start development server
uvicorn app.main:app --reload --port 8000

# Run tests
pytest tests/

# Type checking
mypy app/

# Code formatting
black app/
```

### Web Dashboard
```bash
# Development server
npm run dev

# Production build
npm run build

# Linting
npm run lint
```

### Desktop Agent
```bash
# Development
npm run dev

# Build (requires Rust + VS Build Tools)
npm run build

# Bundle for distribution
npm run package
```

**Note**: Tauri build requires:
- Rust (1.70+) with MSVC toolchain
- Visual Studio Build Tools with C++ workload
- If build fails due to WDAC/McAfee policies, see `tauri_windows_limits.md`

### Mobile App
```bash
# Development
npx expo start

# Android
npx expo run:android

# iOS
npx expo run:ios
```

## Coding Standards
- Python: Black + mypy
- TypeScript: ESLint + Prettier
- Rust: rustfmt + clippy

## Contributing
1. Create feature branch
2. Make changes with tests
3. Run linting/type checks
4. Submit Pull Request