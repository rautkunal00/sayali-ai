#!/usr/bin/env pwsh
# Start Sayali AI Backend Server

$ErrorActionPreference = 'Stop'

$pythonPath = "C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64"
$backendDir = "C:\Sayali AI\backend"

Write-Host "Starting backend server on http://localhost:8000..." -ForegroundColor Green
Write-Host "Python: $pythonPath\python.exe" -ForegroundColor DarkGray
Write-Host "Directory: $backendDir" -ForegroundColor DarkGray

Push-Location $backendDir
try {
    & "$pythonPath\python.exe" server.py
} finally {
    Pop-Location
}