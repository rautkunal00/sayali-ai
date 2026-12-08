@echo off
set PATH=%PATH%;C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64;C:\Users\rautk\AppData\Local\Python\pythoncore-3.11-64\Scripts
cd /d C:\Sayali AI\backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload