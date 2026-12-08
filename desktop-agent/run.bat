@echo off
setlocal
cd /d "%~dp0"
echo Starting Sayali Desktop Agent (Python)...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate.bat
if not exist "venv\Lib\site-packages\pyautogui" (
    echo Installing dependencies...
    pip install pyautogui psutil python-socketio requests
)
python agent.py
endlocal