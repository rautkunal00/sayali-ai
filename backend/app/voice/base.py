from abc import ABC, abstractmethod
from typing import Optional, BinaryIO

class BaseSTT(ABC):
    @abstractmethod
    async def transcribe(self, audio_data: BinaryIO) -> str:
        pass

class BaseTTS(ABC):
    @abstractmethod
    async def synthesize(self, text: str) -> BinaryIO:
        pass

class VoiceService:
    def __init__(self, stt: Optional[BaseSTT] = None, tts: Optional[BaseTTS] = None):
        self.stt = stt
        self.tts = tts
    
    async def process_audio(self, audio: BinaryIO) -> str:
        if not self.stt:
            raise ValueError("STT provider not configured")
        return await self.stt.transcribe(audio)
    
    async def speak(self, text: str) -> BinaryIO:
        if not self.tts:
            raise ValueError("TTS provider not configured")
        return await self.tts.synthesize(text)