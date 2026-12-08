import httpx
from typing import BinaryIO
from app.voice.base import BaseSTT
from app.config import settings

class WhisperSTT(BaseSTT):
    def __init__(self, api_key: str, base_url: str = "https://api.openai.com/v1"):
        self.api_key = api_key
        self.base_url = base_url
    
    async def transcribe(self, audio_data: BinaryIO) -> str:
        async with httpx.AsyncClient() as client:
            files = {"file": ("audio.wav", audio_data, "audio/wav")}
            headers = {"Authorization": f"Bearer {self.api_key}"}
            response = await client.post(
                f"{self.base_url}/audio/transcriptions",
                files=files,
                headers=headers,
                data={"model": "whisper-1"}
            )
            response.raise_for_status()
            return response.json().get("text", "")