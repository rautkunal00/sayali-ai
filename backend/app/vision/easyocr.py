import io
import logging
import tempfile
import os
from typing import BinaryIO, List, Optional

from app.vision.base import BaseOCR, BaseVision, VisionService

try:
    import easyocr
    EASYOCR_AVAILABLE = True
except ImportError:
    EASYOCR_AVAILABLE = False
    easyocr = None

try:
    from PIL import Image
    import numpy as np
except ImportError:
    Image = None
    np = None

logger = logging.getLogger("sayali.vision.easyocr")


class EasyOCR(BaseOCR):
    def __init__(self, languages: List[str] = None):
        if not EASYOCR_AVAILABLE:
            logger.warning("EasyOCR not installed, OCR will return placeholder")
            self.reader = None
            return
        
        self.reader = easyocr.Reader(languages or ['en'])
    
    async def extract_text(self, image_data: BinaryIO) -> str:
        if not self.reader:
            return "[EasyOCR not installed - image text extraction unavailable]"
        
        try:
            image_bytes = image_data.read()
            
            with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as tmp:
                tmp.write(image_bytes)
                tmp_path = tmp.name
            
            try:
                if Image:
                    image = Image.open(io.BytesIO(image_bytes))
                    image = image.convert('RGB')
                    np_array = np.array(image)
                    result = self.reader.readtext(np_array, detail=0)
                    return '\n'.join(result) if result else ""
                else:
                    result = self.reader.readtext(image_bytes)
                    return '\n'.join([item[1] for item in result]) if result else ""
            finally:
                if os.path.exists(tmp_path):
                    os.unlink(tmp_path)
                    
        except Exception as e:
            logger.error(f"OCR extraction failed: {e}")
            return f"[OCR error: {str(e)}]"


class VisionAPI(BaseVision):
    def __init__(self):
        pass
    
    async def analyze_image(self, image_data: BinaryIO) -> dict:
        return {
            "description": "[Image analysis unavailable - no vision provider]",
            "objects": [],
            "text": "",
            "dominant_colors": [],
            "quality": {}
        }


def create_vision_service(languages: List[str] = None) -> VisionService:
    ocr = EasyOCR(languages=languages) if EASYOCR_AVAILABLE else EasyOCR(languages or ['en'])
    vision = VisionAPI()
    return VisionService(ocr=ocr, vision=vision)