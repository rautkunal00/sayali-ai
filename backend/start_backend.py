import sys
sys.path.insert(0, r'C:\Sayali AI')
import uvicorn
from app.main import app
uvicorn.run(app, host='0.0.0.0', port=8000)
