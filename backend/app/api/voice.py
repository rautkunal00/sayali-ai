from typing import BinaryIO
from fastapi import APIRouter, UploadFile, File, Form
from app.voice import create_voice_service

router = APIRouter()

voice_service = None

def get_voice_service():
    global voice_service
    if voice_service is None:
        voice_service = create_voice_service()
    return voice_service


@router.post("/voice/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    service = get_voice_service()
    audio_bytes = await file.read()
    
    import io
    audio_data = io.BytesIO(audio_bytes)
    
    try:
        text = await service.process_audio(audio_data)
        return {"text": text, "provider": "whisper"}
    except Exception as e:
        return {"text": f"[Transcription error: {str(e)}]", "error": str(e)}


@router.post("/voice/speak")
async def synthesize_text(text: str = Form(...)):
    service = get_voice_service()
    
    try:
        audio_data = await service.speak(text)
        return {"audio_data": audio_data.read().hex(), "mime_type": "audio/wav", "provider": "piper"}
    except Exception as e:
        return {"audio_data": None, "error": str(e)}