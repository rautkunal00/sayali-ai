from abc import ABC, abstractmethod
from typing import Optional, BinaryIO, Dict, Any

class BaseVision(ABC):
    @abstractmethod
    async def analyze_image(self, image_data: BinaryIO) -> Dict[str, Any]:
        pass

class BaseOCR(ABC):
    @abstractmethod
    async def extract_text(self, image_data: BinaryIO) -> str:
        pass

class VisionService(BaseVision):
    def __init__(self, ocr: Optional[BaseOCR] = None, vision: Optional[BaseVision] = None):
        self.ocr = ocr
        self.vision = vision
    
    async def analyze_image(self, image_data: BinaryIO) -> Dict[str, Any]:
        result = {
            "objects": [],
            "text": "",
            "dominant_colors": [],
            "description": "image_description_placeholder"
        }
        
        if self.ocr:
            try:
                result["text"] = await self.ocr.extract_text(image_data)
            except Exception as e:
                result["text"] = f"[OCR error: {str(e)}]"
        
        if self.vision:
            try:
                vision_result = await self.vision.analyze_image(image_data)
                result.update(vision_result)
            except Exception as e:
                pass
        
        return result