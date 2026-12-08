import io
import logging
import subprocess
import tempfile
import os
from typing import BinaryIO, Optional
import numpy as np
from app.voice.base import BaseSTT

logger = logging.getLogger("sayali.voice.whisper_local")

class LocalWhisperSTT(BaseSTT):
    def __init__(self, model_path: str = "./models/whisper", model_size: str = "medium"):
        self.model_path = model_path
        self.model_size = model_size
        self._whisper_executable = self._find_whisper_executable()
        self._model_file = self._get_model_file()
    
    def _find_whisper_executable(self) -> Optional[str]:
        possible_paths = [
            "whisper",
            "whisper.cpp",
            "./whisper/main",
            "./models/whisper/whisper",
            "./models/whisper/bin/whisper",
            os.path.expanduser("~/whisper.cpp/main"),
        ]
        for path in possible_paths:
            if os.path.exists(path) or subprocess.run(["which", path], capture_output=True).returncode == 0:
                return path
        
        if os.path.exists("node_modules/whisper-cpp"):
            return os.path.join("node_modules/whisper-cpp", "bin", "whisper")
        
        logger.warning("Whisper executable not found, TTS will use placeholder")
        return None
    
    def _get_model_file(self) -> Optional[str]:
        if not os.path.exists(self.model_path):
            return None
        
        model_extensions = [".gguf", ".bin", ".model"]
        for root, dirs, files in os.walk(self.model_path):
            for file in files:
                if (any(file.endswith(ext) for ext in model_extensions) or 
                    "whisper" in file.lower() and file.endswith(".bin")):
                    return os.path.join(root, file)
        return None
    
    async def transcribe(self, audio_data: BinaryIO) -> str:
        if not self._whisper_executable:
            return self._transcribe_with_api_key()
        
        if not self._model_file:
            logger.warning("Whisper model not found, returning placeholder")
            return "Transcription placeholder - model not available"
        
        try:
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(audio_data.read())
                tmp_path = tmp.name
            
            output_file = tmp_path.replace(".wav", ".txt")
            
            cmd = [
                self._whisper_executable,
                "--model", self._model_file,
                "--language", "en",
                "--output", "txt",
                "--output-dir", os.path.dirname(output_file),
                tmp_path
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
            
            os.unlink(tmp_path)
            
            if result.returncode == 0:
                if os.path.exists(output_file):
                    with open(output_file, "r") as f:
                        text = f.read()
                    os.unlink(output_file)
                    return text
                return result.stdout.strip()
            
            logger.error(f"Whisper transcription failed: {result.stderr}")
            return "Transcription failed"
            
        except subprocess.TimeoutExpired:
            logger.error("Whisper transcription timed out")
            return "Transcription timed out"
        except Exception as e:
            logger.error(f"Whisper transcription error: {e}")
            return f"Transcription error: {str(e)}"
    
    async def _transcribe_with_api_key(self) -> str:
        from app.config import settings
        if settings.WHISPER_API_KEY:
            from app.voice.whisper import WhisperSTT
            api_stt = WhisperSTT(settings.WHISPER_API_KEY)
            return await api_stt.transcribe(await self._read_audio())
        return "[Whisper model and API key not configured - please install whisper.cpp or provide WHISPER_API_KEY]"
    
    async def _read_audio(self) -> io.BytesIO:
        if isinstance(self._audio_buffer, io.BytesIO):
            return self._audio_buffer
        return io.BytesIO(self._audio_buffer) if hasattr(self, '_audio_buffer') else io.BytesIO(b"")