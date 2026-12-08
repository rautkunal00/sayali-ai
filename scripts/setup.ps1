# Setup script for Sayali AI
# Run from PowerShell as Administrator for system features

param(
    [switch]$SkipDesktopAgent = $false,
    [switch]$SkipMobile = $false
)

Write-Host "Setting up Sayali AI development environment..." -ForegroundColor Cyan

# Python setup
Write-Host "[1/5] Setting up Python environment..." -ForegroundColor Yellow
python -m venv .venv
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Created virtual environment" -ForegroundColor Green
}

# Install Python dependencies
Write-Host "[2/5] Installing Python dependencies..." -ForegroundColor Yellow
.venv\Scripts\pip install -r backend/requirements.txt
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Python dependencies installed" -ForegroundColor Green
}

# Install frontend dependencies
Write-Host "[3/5] Installing web dashboard dependencies..." -ForegroundColor Yellow
cd web-dashboard
npm install
if ($LASTEXITCODE -eq 0) {
    Write-Host "  Web dashboard dependencies installed" -ForegroundColor Green
}
cd ..

if (-not $SkipDesktopAgent) {
    Write-Host "[4/5] Setting up desktop agent..." -ForegroundColor Yellow
    cd desktop-agent
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  Desktop agent dependencies installed" -ForegroundColor Green
    }
    rustup target add x86_64-pc-windows-msvc
    cd ..
}

if (-not $SkipMobile) {
    Write-Host "[5/5] Setting up mobile app..." -ForegroundColor Yellow
    cd mobile-app
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  Mobile app dependencies installed" -ForegroundColor Green
    }
    cd ..
}

Write-Host "`nSetup complete!" -ForegroundColor Green
Write-Host "To start development:" -ForegroundColor Cyan
Write-Host "  Backend:  cd backend; .venv\Scripts\activate; uvicorn app.main:app --reload"
Write-Host "  Web:      cd web-dashboard; npm run dev"
Write-Host "  Desktop:  cd desktop-agent; npm run dev"