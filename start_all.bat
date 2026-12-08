@echo off
setlocal enabledelayedexpansion

echo ========================================
echo SAYALI AI Ecosystem - Service Starter
echo ========================================

set PYTHON_PATH=C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64
set PATH=%PATH%;%PYTHON_PATH%;%PYTHON_PATH%\Scripts

echo [1/4] Starting Backend Server (uvicorn)...
start "SAYALI Backend" cmd /c "cd /d C:\Sayali AI\backend && python -c "import sys; sys.path.insert(0, 'C:/Sayali AI'); import uvicorn; from app.main import app; uvicorn.run(app, host='0.0.0.0', port=8000)" && pause"

timeout /t 2 >nul

echo [2/4] Checking if Backend is running...
powershell -Command "try { $req = [System.Net.HttpWebRequest]::Create('http://localhost:8000'); $req.Method = 'GET'; $resp = $req.GetResponse(); Write-Host 'Backend Status: ' $resp.StatusCode } catch { Write-Host 'Backend may need time to start...' }"

echo [3/4] Starting Web Dashboard (Vite)...
cd /d C:\Sayali AI\web-dashboard
start "SAYALI Web Dashboard" cmd /c "npm run dev && pause"

echo [4/4] All services starting...
echo.
echo ========================================
echo Services Running:
echo   - Backend: http://localhost:8000
echo   - Web Dashboard: http://localhost:5173
echo ========================================
echo.
echo Login Credentials:
echo   Admin:  admin@sayali.ai / admin123
echo   Test:   test@test.com    / password
echo.
pause