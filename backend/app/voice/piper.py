import io
import logging
import os
import struct
from typing import BinaryIO, Optional
import numpy as np
try:
    from piper_tts import PiperVoice, SynthesisConfig
except ImportError:
    PiperVoice = None
    SynthesisConfig = None
from app.voice.base import BaseTTS

logger = logging.getLogger("sayali.voice.piper")

class PiperTTS(BaseTTS):
    def __init__(self, model_path: str, model_name: str = "en_GB Caroline-medium", voice_name: str = "female"):
        self.model_path = model_path
        self.model_name = model_name
        self.voice_name = voice_name
        self._voice = None
    
    def _load_voice(self) -> Optional[PiperVoice]:
        if PiperVoice is None:
            logger.warning("piper_tts module not available")
            return None
        model_file = self._get_model_file()
        if not model_file:
            logger.warning("Piper model not found")
            return None
        
        try:
            return PiperVoice.load(model_file)
        except Exception as e:
            logger.error(f"Failed to load Piper voice: {e}")
            return None
    
    async def synthesize(self, text: str, output_format: str = "wav") -> BinaryIO:
        if self._voice is None:
            self._voice = self._load_voice()
        
        if self._voice is None:
            logger.warning("No Piper voice available, returning placeholder audio")
            return self._create_placeholder_audio()
        
        try:
            import numpy as np
            config = SynthesisConfig()
            audio_chunks = list(self._voice.synthesize(text, config))
            
            if not audio_chunks:
                logger.warning("No audio chunks generated")
                return self._create_placeholder_audio()
            
            # Concatenate all audio chunks
            audio_bytes = b""
            for chunk in audio_chunks:
                if hasattr(chunk, 'audio_int16_bytes'):
                    audio_bytes += chunk.audio_int16_bytes
                elif hasattr(chunk, 'audio_float_bytes'):
                    # Convert float to int16
                    audio_float = np.frombuffer(chunk.audio_float_bytes, dtype=np.float32)
                    audio_int16 = (audio_float * 32767).astype(np.int16).tobytes()
                    audio_bytes += audio_int16
            
            if len(audio_bytes) == 0:
                logger.warning("Empty audio bytes")
                return self._create_placeholder_audio()
            
            audio_int16 = np.frombuffer(audio_bytes, dtype=np.int16)
            if np.abs(audio_int16).sum() == 0:
                logger.warning("Generated silent audio")
                return self._create_placeholder_audio()
            
            data_size = len(audio_bytes)
            sample_rate = 22050
            
            header = self._create_wav_header(sample_rate, data_size)
            
            return io.BytesIO(header + audio_bytes)
            
        except Exception as e:
            logger.error(f"Piper synthesis error: {e}")
            import traceback
            traceback.print_exc()
            return self._create_placeholder_audio()
    
    def _get_model_file(self) -> Optional[str]:
        model_extensions = [".onnx", ".onnx.bin"]
        for root, dirs, files in os.walk(self.model_path):
            for file in files:
                if any(file.endswith(ext) for ext in model_extensions):
                    return os.path.join(root, file)
        return None
    
    def _create_placeholder_audio(self, duration: float = 0.5, sample_rate: int = 22050) -> BinaryIO:
        t = np.linspace(0, duration, int(sample_rate * duration), False)
        frequency = 440
        samples = np.sin(2 * np.pi * frequency * t) * 0.5
        audio = (samples * 32767).astype(np.int16).tobytes()
        return io.BytesIO(self._create_wav_header(sample_rate, len(audio)) + audio)
    
    def _create_wav_header(self, sample_rate: int, data_size: int, channels: int = 1) -> bytes:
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
            '<4sIHHIIHH',
            fmt,
            16,
            1,
            channels,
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