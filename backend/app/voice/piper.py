import io
import logging
import subprocess
import tempfile
import os
from typing import BinaryIO, Optional
from app.voice.base import BaseTTS

logger = logging.getLogger("sayali.voice.piper")

class PiperTTS(BaseTTS):
    def __init__(self, model_path: str, model_name: str = "en_GB Caroline-medium", voice_name: str = "female"):
        self.model_path = model_path
        self.model_name = model_name
        self.voice_name = voice_name
        self._piper_executable = self._find_piper_executable()
    
    def _find_piper_executable(self) -> Optional[str]:
        possible_paths = [
            "piper",
            "./piper/piper",
            "./models/piper/bin/piper",
            "C:/Program Files/Piper/piper.exe",
            os.path.expanduser("~/piper/bin/piper"),
        ]
        for path in possible_paths:
            if os.path.exists(path) or subprocess.run(["which", path], capture_output=True).returncode == 0:
                return path
        logger.warning("Piper executable not found, TTS will return placeholder")
        return None
    
    async def synthesize(self, text: str, output_format: str = "wav") -> BinaryIO:
        if not self._piper_executable:
            logger.warning("No Piper executable available, returning placeholder audio")
            return self._create_placeholder_audio()
        
        model_file = self._get_model_file()
        if not model_file:
            logger.warning("Piper model not found, returning placeholder audio")
            return self._create_placeholder_audio()
        
        try:
            with tempfile.NamedTemporaryFile(suffix=f".{output_format}", delete=False) as tmp:
                tmp_path = tmp.name
            
            cmd = [
                self._piper_executable,
                "--model", model_file,
                "--text", text,
                "--output", tmp_path
            ]
            
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
            
            if result.returncode == 0 and os.path.exists(tmp_path):
                with open(tmp_path, "rb") as f:
                    audio_data = f.read()
                os.unlink(tmp_path)
                return io.BytesIO(audio_data)
            else:
                logger.error(f"Piper synthesis failed: {result.stderr}")
                return self._create_placeholder_audio()
                
        except subprocess.TimeoutExpired:
            logger.error("Piper synthesis timed out")
            return self._create_placeholder_audio()
        except Exception as e:
            logger.error(f"Piper synthesis error: {e}")
            return self._create_placeholder_audio()
    
    def _get_model_file(self) -> Optional[str]:
        model_extensions = [".onnx", ".onnx.bin"]
        for root, dirs, files in os.walk(self.model_path):
            for file in files:
                if any(file.endswith(ext) for ext in model_extensions):
                    return os.path.join(root, file)
        return None
    
    def _create_placeholder_audio(self, duration: float = 0.5, sample_rate: int = 22050) -> BinaryIO:
        import numpy as np
        t = np.linspace(0, duration, int(sample_rate * duration), False)
        frequency = 440
        samples = np.sin(2 * np.pi * frequency * t) * 0.5
        audio = (samples * 32767).astype(np.int16).tobytes()
        return io.BytesIO(self._create_wav_header(sample_rate, len(audio)))
    
    def _create_wav_header(self, sample_rate: int, data_size: int, channels: int = 1) -> bytes:
        import struct
        block_align = channels * 2
        byte_rate = sample_rate * block_align
        riff = b'RIFF'
        wave = b'WAVE'
        fmt = b'fmt '
        data = b'data'
        
        header = struct.pack(
            '<4sI4s',
            riff,
            36 + data_size,
            wave
        )
        header += struct.pack(
            '<4sHHIIHH',
            fmt,
            16,
            1,
            sample_rate,
            byte_rate,
            block_align,
            16
        )
        header += struct.pack(
            '<4sI',
            data,
            data_size
        )
        return header