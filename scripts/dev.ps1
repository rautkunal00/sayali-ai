# Development startup script for Sayali AI
# Starts all components in parallel

param(
    [switch]$OpenBrowser = $true,
    [int]$BackendPort = 8000,
    [int]$WebPort = 5173
)

Write-Host "Starting Sayali AI development environment..." -ForegroundColor Cyan

# Start backend in background
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd C:\Sayali AI\backend; .\.venv\Scripts\Activate.ps1; uvicorn app.main:app --reload --port $BackendPort" -WorkingDirectory "C:\Sayali AI\backend"

Write-Host "  Backend starting on port $BackendPort" -ForegroundColor Green

# Start web dashboard
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd C:\Sayali AI\web-dashboard; npm run dev" -WorkingDirectory "C:\Sayali AI\web-dashboard"

Write-Host "  Web dashboard starting on port $WebPort" -ForegroundColor Green

if ($OpenBrowser) {
    Start-Sleep -Seconds 5
    Start-Process "http://localhost:$WebPort"
    Write-Host "  Opened browser to http://localhost:$WebPort" -ForegroundColor Green
}

Write-Host "`nAll components started!" -ForegroundColor Cyan
Write-Host "Backend:  http://localhost:$BackendPort"
Write-Host "Web:      http://localhost:$WebPort"
Write-Host "API Docs: http://localhost:$BackendPort/api/v1/docs"