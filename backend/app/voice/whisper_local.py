import io
import logging
import subprocess
import tempfile
import os
import shutil
from typing import BinaryIO, Optional
import numpy as np
from app.voice.base import BaseSTT

logger = logging.getLogger("sayali.voice.whisper_local")

# Add ffmpeg to PATH for whisper - must be done before importing whisper
FFMPEG_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "")
if os.path.exists(os.path.join(FFMPEG_DIR, "ffmpeg.exe")):
    os.environ["PATH"] = FFMPEG_DIR + os.pathsep + os.environ["PATH"]
    logger.info(f"Added ffmpeg to PATH: {FFMPEG_DIR}")

class LocalWhisperSTT(BaseSTT):
    def __init__(self, model_path: str = "./models/whisper", model_size: str = "medium"):
        self.model_path = model_path
        self.model_size = model_size
        self._whisper_executable = self._find_whisper_executable()
        self._model_file = self._get_model_file()
        self._python_whisper_model = None
    
    def _find_whisper_executable(self) -> Optional[str]:
        # We don't use the whisper.cpp CLI tool; we use the Python whisper API instead
        # Return None to skip the CLI path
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
    
    def _load_python_whisper(self):
        """Load Python whisper model lazily."""
        if self._python_whisper_model is None:
            try:
                import whisper
                logger.info(f"Loading Python whisper model: {self.model_size}")
                self._python_whisper_model = whisper.load_model(self.model_size)
            except Exception as e:
                logger.error(f"Failed to load Python whisper model: {e}")
                self._python_whisper_model = False
        return self._python_whisper_model
    
    async def transcribe(self, audio_data: BinaryIO) -> str:
        # Try whisper.cpp first if available
        if self._whisper_executable and self._model_file:
            return await self._transcribe_with_cpp(audio_data)
        
        # Fallback to Python whisper package
        model = self._load_python_whisper()
        if model:
            return await self._transcribe_with_python_whisper(audio_data, model)
        
        # Final fallback to API key
        return await self._transcribe_with_api_key()
    
    async def _transcribe_with_cpp(self, audio_data: BinaryIO) -> str:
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
    
    async def _transcribe_with_python_whisper(self, audio_data: BinaryIO, model) -> str:
        try:
            import tempfile
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(audio_data.read())
                tmp_path = tmp.name
            
            logger.info(f"Transcribing with Python whisper ({self.model_size})")
            result = model.transcribe(tmp_path, language="en")
            
            os.unlink(tmp_path)
            
            text = result.get("text", "").strip()
            logger.info(f"Transcription result: {text[:100]}...")
            return text if text else "No speech detected"
            
        except Exception as e:
            logger.error(f"Python whisper transcription error: {e}")
            return f"Transcription error: {str(e)}"
    
    async def _transcribe_with_api_key(self) -> str:
        from app.config import settings
        if settings.WHISPER_API_KEY:
            from app.voice.whisper import WhisperSTT
            api_stt = WhisperSTT(settings.WHISPER_API_KEY)
            return await api_stt.transcribe(await self._read_audio())
        return "[Whisper not configured - install whisper.cpp models or Python whisper package]"
