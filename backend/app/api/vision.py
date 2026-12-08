from typing import BinaryIO
from fastapi import APIRouter, UploadFile, File
from app.vision.base import VisionService
from app.vision.easyocr import create_vision_service

router = APIRouter()

vision_service = None

def get_vision_service():
    global vision_service
    if vision_service is None:
        vision_service = create_vision_service()
    return vision_service


@router.post("/vision/ocr")
async def ocr_image(file: UploadFile = File(...)):
    service = get_vision_service()
    content = await file.read()
    
    import io
    try:
        text = await service.ocr.extract_text(io.BytesIO(content))
        return {"text": text}
    except Exception as e:
        return {"text": f"[OCR error: {str(e)}]" , "error": str(e)}


@router.post("/vision/analyze")
async def analyze_image(file: UploadFile = File(...)):
    service = get_vision_service()
    content = await file.read()
    
    import io
    try:
        result = await service.analyze_image(io.BytesIO(content))
        return {"analysis": result}
    except Exception as e:
        return {"analysis": {"error": str(e)}}