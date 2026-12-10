from typing import BinaryIO
from fastapi import APIRouter, UploadFile, File, Form
from pydantic import BaseModel
from app.voice import create_voice_service
from app.core.orchestrator import orchestrator
from app.providers.base import Message, Role
from app.config import settings

router = APIRouter()

class ChatRequest(BaseModel):
    message: str
    speak: bool = False

class ChatResponse(BaseModel):
    text: str
    audio_data: str | None = None
    mime_type: str | None = None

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


@router.post("/voice/chat", response_model=ChatResponse)
async def chat_with_ai(request: ChatRequest):
    """Chat with AI and optionally get audio response."""
    # Try FreeLLM first
    provider = orchestrator.select_provider()
    
    async def try_chat(provider, model_name):
        messages = [
            Message(role=Role.SYSTEM, content="You are Sayali, a helpful AI assistant. Keep responses concise and natural for voice conversation."),
            Message(role=Role.USER, content=request.message)
        ]
        response = await provider.chat(
            messages=messages,
            model=model_name,
            temperature=0.7
        )
        ai_text = response.get("choices", [{}])[0].get("message", {}).get("content", "I'm not sure how to respond.")
        
        audio_data = None
        mime_type = None
        if request.speak and ai_text:
            try:
                voice_service = get_voice_service()
                audio_result = await voice_service.speak(ai_text)
                audio_data = audio_result.read().hex()
                mime_type = "audio/wav"
            except Exception as e:
                print(f"TTS error: {e}")
        return ChatResponse(text=ai_text, audio_data=audio_data, mime_type=mime_type)
    
    if provider:
        try:
            return await try_chat(provider, orchestrator._get_default_model())
        except Exception as e:
            print(f"FreeLLM error: {e}")
    
    # Fallback to Ollama
    ollama_provider = orchestrator.providers.get("ollama")
    if ollama_provider:
        try:
            return await try_chat(ollama_provider, settings.OLLAMA_MODEL)
        except Exception as e:
            print(f"Ollama error: {e}")
    
    # Final fallback
    import random
    fallback_responses = [
        "I'm running in demo mode. Configure FreeLLM or Ollama for real AI responses.",
        "No AI provider available. Please set FREELLM_API_KEY or run Ollama locally.",
    ]
    ai_text = random.choice(fallback_responses)
    audio_data = None
    mime_type = None
    if request.speak and ai_text:
        try:
            voice_service = get_voice_service()
            audio_result = await voice_service.speak(ai_text)
            audio_data = audio_result.read().hex()
            mime_type = "audio/wav"
        except Exception:
            pass
    return ChatResponse(text=ai_text, audio_data=audio_data, mime_type=mime_type)