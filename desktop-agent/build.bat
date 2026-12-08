@echo off
setlocal
echo Building Sayali Desktop Agent executable...
cd /d "%~dp0"
call backend\.venv\Scripts\activate.bat
install_requires="pyautogui psutil python-socketio requests pillow pyperclip"
for /f "delims=" %%i in ('pip freeze ^| findstr /i "pyautogui"') do set HAS_PYAUTOGUI=1
if not defined HAS_PYAUTOGUI (
    pip install pyautogui psutil python-socketio requests
)
pip install pyinstaller --quiet
echo Building executable with PyInstaller...
pyinstaller --onefile --windowed --name SayaliAgent agent.py
echo Build complete. Executable at: dist\SayaliAgent.exe
endlocal