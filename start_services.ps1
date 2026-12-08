param(
    [string]$Action = "start"
)

$pythonPath = "C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64"
$nodePath = "C:\Users\rautk\AppData\Local\nvm\v26.5.0"
$backendDir = "C:\Sayali AI\backend"
$webDir = "C:\Sayali AI\web-dashboard"

function Start-Backend {
    Write-Host "Starting backend server on http://localhost:8000..." -ForegroundColor Green
    # Kill any existing uvicorn/python processes on port 8000
    $port8000Processes = Get-NetTCPConnection -LocalPort 8000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($procId in $port8000Processes) {
        try { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } catch {}
    }
    Start-Sleep -Seconds 1
    
    $scriptPath = Join-Path $backendDir "start_backend.py"
    @"
import sys
sys.path.insert(0, r'C:\Sayali AI')
import uvicorn
from app.main import app
uvicorn.run(app, host='0.0.0.0', port=8000)
"@ | Set-Content -Path $scriptPath -Encoding UTF8
    Start-Process -FilePath "$pythonPath\python.exe" -ArgumentList "`"$scriptPath`"" -WorkingDirectory $backendDir -NoNewWindow
}

function Start-WebDashboard {
    Write-Host "Starting web dashboard on http://localhost:5173..." -ForegroundColor Green
    # Kill any existing Vite processes on port 5173
    $port5173Processes = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique
    foreach ($procId in $port5173Processes) {
        try { Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue } catch {}
    }
    # Remove Vite lock file
    $lockFile = Join-Path $webDir "node_modules\.vite\lock"
    if (Test-Path $lockFile) {
        Remove-Item $lockFile -Force -Confirm:$false -ErrorAction SilentlyContinue
    }
    Start-Sleep -Seconds 1
    Start-Process -FilePath "$nodePath\npm.cmd" -ArgumentList "run", "dev", "--", "--bypass-lock" -WorkingDirectory $webDir -NoNewWindow
}

function Test-Backend {
    try {
        $req = [System.Net.HttpWebRequest]::Create('http://localhost:8000')
        $req.Method = 'GET'
        $resp = $req.GetResponse()
        Write-Host "Backend status: $($resp.StatusCode)" -ForegroundColor Green
        $resp.Close()
    } catch {
        Write-Host "Backend not responding. Start it first." -ForegroundColor Red
    }
}

switch ($Action) {
    "start" {
        Write-Host "========================================" -ForegroundColor Cyan
        Write-Host "SAYALI AI Ecosystem - Service Starter" -ForegroundColor Cyan
        Write-Host "========================================" -ForegroundColor Cyan
        Start-Backend
        Start-Sleep -Seconds 3
        Start-WebDashboard
        Write-Host ""
        Write-Host "Services running!" -ForegroundColor Green
        Write-Host "  Backend: http://localhost:8000" -ForegroundColor White
        Write-Host "  Web Dashboard: http://localhost:5173" -ForegroundColor White
        Write-Host ""
        Write-Host "Login Credentials:" -ForegroundColor Yellow
        Write-Host "  Admin:  admin@sayali.ai / admin123" -ForegroundColor White
        Write-Host "  Test:   test@test.com    / password" -ForegroundColor White
    }
    "backend" { Start-Backend }
    "web" { Start-WebDashboard }
    "status" { Test-Backend }
    default {
        Write-Host "Usage: .\start_services.ps1 [start|backend|web|status]"
    }
}