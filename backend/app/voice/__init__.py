from app.config import settings

from .base import VoiceService, BaseSTT, BaseTTS
from .whisper import WhisperSTT
try:
    from .piper import PiperTTS
except ImportError:
    PiperTTS = None
from .whisper_local import LocalWhisperSTT


def create_voice_service() -> VoiceService:
    whisper_stt: BaseSTT
    if settings.WHISPER_API_KEY:
        whisper_stt = WhisperSTT(settings.WHISPER_API_KEY)
    else:
        whisper_stt = LocalWhisperSTT(
            model_path=settings.WHISPER_MODEL_PATH or "./models/whisper",
            model_size=settings.WHISPER_MODEL_SIZE or "medium"
        )
    
    if PiperTTS is not None:
        piper_tts = PiperTTS(
            model_path=settings.PIPER_MODEL_PATH,
            voice_name=settings.PIPER_VOICE or "female"
        )
    else:
        piper_tts = None
    return VoiceService(stt=whisper_stt, tts=piper_tts)