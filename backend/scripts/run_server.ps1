#!/usr/bin/env pwsh
# Run the SAYALI backend server

$env:PYTHONPATH = "$PWD"

uvicorn app.main:app `
    --host 0.0.0.0 `
    --port 8001 `
    --reload