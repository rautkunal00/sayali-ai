# SAYALI AI Ecosystem - Service Starter

$ErrorActionPreference = 'Stop'

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "SAYALI AI Ecosystem - Service Starter" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Add Python to PATH
$pythonPath = "C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64"
$env:PATH += ";$pythonPath;$pythonPath\Scripts"

Write-Host "`n[1/4] Starting Backend Server (uvicorn)..." -ForegroundColor Yellow

# Start backend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Sayali AI\backend'; python -c `"import sys; sys.path.insert(0, 'C:/Sayali AI'); import uvicorn; from app.main import app; uvicorn.run(app, host='0.0.0.0', port=8000)`" -ArgumentList @{Id='Sayali Backend'}

Start-Sleep -Seconds 3

Write-Host "[2/4] Checking if Backend is running..." -ForegroundColor Yellow
try {
    $webRequest = [System.Net.WebRequest]::Create('http://localhost:8000')
    $response = $webRequest.GetResponse()
    Write-Host "Backend Status: $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "Backend may need time to start..." -ForegroundColor Yellow
}

Write-Host "[3/4] Starting Web Dashboard (Vite)..." -ForegroundColor Yellow

# Start Vite in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Sayali AI\web-dashboard'; npm run dev" -ArgumentList @{Id='Sayali Web'}

Write-Host "[4/4] All services starting..." -ForegroundColor Green
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Services Running:" -ForegroundColor Cyan
Write-Host "  - Backend: http://localhost:8000" -ForegroundColor Green
Write-Host "  - Web Dashboard: http://localhost:5173" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Login Credentials:" -ForegroundColor Yellow
Write-Host "  Admin:  admin@sayali.ai / admin123" -ForegroundColor White
Write-Host "  Test:   test@test.com    / password" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to close this window..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey('NoEcho,IncludeKeyDown')