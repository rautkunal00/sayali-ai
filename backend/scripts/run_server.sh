#!/bin/bash
# Run the SAYALI backend server

export PYTHONPATH="${PYTHONPATH}:$(pwd)"

uvicorn app.main:app \
    --host 0.0.0.0 \
    --port 8000 \
    --reload