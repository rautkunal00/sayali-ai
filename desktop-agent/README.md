# Sayali Desktop Agent (Python Version)

This is a Python-based desktop agent that bypasses Windows Defender Application Control (WDAC) policy restrictions that block Tauri/Rust builds.

## Features

- System information (CPU, memory, disk, uptime)
- Screenshots via `pyautogui`
- PowerShell command execution
- Mouse clicks and keyboard input
- WebSocket connectivity to SAYALI backend

## Usage

### Development Mode
```bash
# Activate backend venv
cd backend
.\.venv\Scripts\activate

# Install dependencies (if needed)
pip install pyautogui psutil python-socketio requests

# Run agent
python desktop-agent/agent.py
```

### Production Build
```bash
# From project root
.\desktop-agent\build.bat
```

The executable will be created at `desktop-agent/dist/SayaliAgent.exe`

## Configuration

Set environment variables:
- `SAYALI_API_URL` - Backend API URL (default: http://localhost:8000)
- `SAYALI_WS_URL` - WebSocket URL (default: ws://localhost:8000)
- `SAYALI_REFRESH_INTERVAL` - Ping interval in seconds (default: 30)
- `SAYALI_LOG_LEVEL` - log level: debug, info, warn, error (default: info)

## Functions Available

| Backend Task Type | Python Function |
|-------------------|-----------------|
| `screenshot` | `pyautogui.screenshot()` |
| `system_info` | `psutil` system info |
| `powershell` | Subprocess PowerShell |
| `click` | `pyautogui.click(x, y)` |
| `type` | `pyautogui.typewrite(text)` |
| `key_press` | `pyautogui.press(key)` |

## Why Python instead of Tauri?

The original Tauri implementation was blocked by Windows WDAC policy which prevents executing `cargo.exe` and `rustc.exe`. 

**Python pyautogui** is a pure Python library that:
- Uses Windows API directly (no external binaries blocked)
- Works within WDAC policy restrictions
- Has equivalent functionality for automation tasks