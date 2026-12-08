#!/usr/bin/env python3
"""
Sayali AI Desktop Agent - Python alternative to Tauri (bypasses WDAC)
Uses pyautogui for Windows automation instead of Rust/Tauri
"""

import asyncio
import json
import os
import sys
import platform
import psutil
import pyautogui
import base64
import time
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, Any

try:
    import requests
    HAS_REQUESTS = True
except ImportError:
    HAS_REQUESTS = False

try:
    import websockets
    HAS_WEBSOCKETS = False
except ImportError:
    HAS_WEBSOCKETS = False

try:
    import socketio
    HAS_SOCKETIO = True
except ImportError:
    HAS_SOCKETIO = False

# Configuration
API_URL = os.environ.get('SAYALI_API_URL', 'http://localhost:8000')
WS_URL = os.environ.get('SAYALI_WS_URL', 'ws://localhost:8000')
REFRESH_INTERVAL = int(os.environ.get('SAYALI_REFRESH_INTERVAL', '30'))
SCREENSHOT_INTERVAL = int(os.environ.get('SAYALI_SCREENSHOT_INTERVAL', '300'))
LOG_LEVEL = os.environ.get('SAYALI_LOG_LEVEL', 'info')

class Logger:
    @staticmethod
    def log(level: str, msg: str):
        if {'debug': 0, 'info': 1, 'warn': 2, 'error': 3}.get(level, 0) >= {'debug': 0, 'info': 1, 'warn': 2, 'error': 3}.get(LOG_LEVEL, 1):
            print(f"[{datetime.now().isoformat()}] [{level.upper()}] {msg}")

class DesktopAgent:
    def __init__(self, config: Optional[Dict] = None):
        self.config = config or {
            'apiUrl': API_URL,
            'wsUrl': WS_URL,
            'refreshInterval': REFRESH_INTERVAL,
            'screenshotInterval': SCREENSHOT_INTERVAL,
            'logLevel': LOG_LEVEL
        }
        self.connected = False
        self.tasks_completed = 0
        self.tasks_running = 0
        self.last_screenshot = time.time()
        self.sio_client = None
        self.last_ping = 0

    def get_system_info(self) -> Dict[str, Any]:
        try:
            cpu_percent = psutil.cpu_percent(interval=0.1)
            memory = psutil.virtual_memory()
            return {
                'os': f"{platform.system()} {platform.release()}",
                'arch': platform.machine(),
                'uptime': psutil.boot_time(),
                'memory': {
                    'total': memory.total,
                    'free': memory.available,
                    'used': memory.used
                },
                'cpu': {
                    'cores': psutil.cpu_count(logical=False),
                    'logical_cores': psutil.cpu_count(logical=True),
                    'usage': cpu_percent
                }
            }
        except Exception as e:
            Logger.log('error', f"Failed to get system info: {e}")
            return {'error': str(e)}

    def take_screenshot(self) -> Optional[str]:
        try:
            screenshot_dir = Path.cwd() / 'screenshots'
            screenshot_dir.mkdir(exist_ok=True)
            
            filename = f"screenshot_{int(time.time())}.png"
            filepath = screenshot_dir / filename
            
            screenshot = pyautogui.screenshot()
            screenshot.save(filepath)
            
            with open(filepath, 'rb') as f:
                data = base64.b64encode(f.read()).decode('utf-8')
            
            Logger.log('info', f"Screenshot saved: {filepath}")
            return data
        except Exception as e:
            Logger.log('error', f"Failed to take screenshot: {e}")
            return None

    def execute_powershell(self, command: str) -> Dict[str, Any]:
        import subprocess
        try:
            result = subprocess.run(
                ['powershell', '-Command', command],
                capture_output=True,
                text=True,
                timeout=30
            )
            return {
                'success': result.returncode == 0,
                'stdout': result.stdout,
                'stderr': result.stderr
            }
        except subprocess.TimeoutExpired:
            return {'success': False, 'error': 'Command timed out (>30s)'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def click_at(self, x: int, y: int):
        pyautogui.click(x, y)

    def type_text(self, text: str, interval: float = 0.05):
        pyautogui.typewrite(text, interval=interval)

    def press_key(self, key: str):
        pyautogui.press(key)

    def scroll(self, amount: int, x: int = 0, y: int = 0):
        pyautogui.scroll(amount, x=x, y=y)

    def get_status(self) -> Dict[str, Any]:
        return {
            'connected': self.connected,
            'lastPing': self.last_ping,
            'tasksCompleted': self.tasks_completed,
            'tasksRunning': self.tasks_running,
            'systemLoad': psutil.cpu_percent(interval=0.1) if platform.system() == 'Windows' else 0,
            'systemInfo': self.get_system_info(),
            'timestamp': datetime.now().isoformat()
        }

    async def send_ping(self, sio):
        try:
            await sio.emit('agent_ping', self.get_status())
            self.last_ping = time.time()
        except Exception as e:
            Logger.log('error', f"Failed to send ping: {e}")

    async def handle_task(self, task_data: Dict[str, Any]):
        task_id = task_data.get('task_id', 'unknown')
        task_type = task_data.get('type', 'unknown')
        
        Logger.log('info', f"Executing task {task_id}: {task_type}")
        self.tasks_running += 1

        try:
            result = None
            
            if task_type == 'screenshot':
                result = {'type': 'screenshot', 'data': self.take_screenshot()}
            elif task_type == 'system_info':
                result = {'type': 'system_info', 'data': self.get_system_info()}
            elif task_type == 'powershell':
                cmd = task_data.get('command', '')
                result = {'type': 'powershell', 'data': self.execute_powershell(cmd)}
            elif task_type == 'click':
                x, y = task_data.get('x', 0), task_data.get('y', 0)
                self.click_at(x, y)
                result = {'type': 'click', 'data': {'x': x, 'y': y, 'success': True}}
            elif task_type == 'type':
                text = task_data.get('text', '')
                self.type_text(text)
                result = {'type': 'type', 'data': {'text': text, 'success': True}}
            elif task_type == 'key_press':
                key = task_data.get('key', '')
                self.press_key(key)
                result = {'type': 'key_press', 'data': {'key': key, 'success': True}}
            else:
                result = {'error': f"Unknown task type: {task_type}"}

            self.tasks_running -= 1
            self.tasks_completed += 1
            
            await self.sio_client.emit('task_result', {
                'task_id': task_id,
                'success': True,
                'result': result,
                'timestamp': datetime.now().isoformat()
            })
            
        except Exception as e:
            self.tasks_running -= 1
            Logger.log('error', f"Task {task_id} failed: {e}")
            await self.sio_client.emit('task_result', {
                'task_id': task_id,
                'success': False,
                'error': str(e),
                'timestamp': datetime.now().isoformat()
            })

    async def connect(self):
        if not HAS_SOCKETIO:
            Logger.log('error', "python-socketio not installed. Install with: pip install python-socketio[client]")
            sys.exit(1)

        self.sio_client = socketio.AsyncClient()

        @self.sio_client.event
        async def connect():
            Logger.log('info', f"Connected to {self.config['wsUrl']}")
            self.connected = True

        @self.sio_client.event
        async def disconnect():
            Logger.log('warn', "Disconnected from server")
            self.connected = False

        @self.sio_client.event
        async def connect_error(error):
            Logger.log('error', f"Connection error: {error}")

        @self.sio_client.on('execute_task')
        async def on_execute_task(data):
            await self.handle_task(data)

        @self.sio_client.on('get_status')
        async def on_get_status():
            await self.sio_client.emit('status_update', self.get_status())

        try:
            await self.sio_client.connect(
                self.config['wsUrl'],
                socketio_path='/socket.io/',
                transports=['websocket'],
                ping_interval=25,
                ping_timeout=20
            )

            while True:
                await self.send_ping(self.sio_client)
                await asyncio.sleep(self.config['refreshInterval'])

        except Exception as e:
            Logger.log('error', f"Connection failed: {e}")
            sys.exit(1)

async def main():
    Logger.log('info', "Starting Sayali AI Desktop Agent...")
    Logger.log('debug', f"Config: {json.dumps({'apiUrl': API_URL, 'wsUrl': WS_URL, 'refreshInterval': REFRESH_INTERVAL, 'screenshotInterval': SCREENSHOT_INTERVAL, 'logLevel': LOG_LEVEL}, indent=2)}")

    agent = DesktopAgent()
    await agent.connect()

if __name__ == '__main__':
    asyncio.run(main())