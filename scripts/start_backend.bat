@echo off
set PATH=%PATH%;C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64;C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64\Scripts
cd /d C:\Sayali AI\backend
python -c "import sys; sys.path.insert(0, 'C:/Sayali AI'); import uvicorn; from app.main import app; uvicorn.run(app, host='0.0.0.0', port=8000)"