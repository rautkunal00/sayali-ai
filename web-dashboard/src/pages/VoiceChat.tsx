import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { apiClient } from '../utils/api'
import { v4 as uuidv4 } from 'uuid'

export default function VoiceChat() {
  const { user, token } = useAuth()

  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState<string>('')
  const [response, setResponse] = useState<string>('')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [logs, setLogs] = useState<Array<{id: string, user: string, ai: string, timestamp: string, audioData?: string, mimeType?: string}>>([])
  const [chatInput, setChatInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Load logs from localStorage on component mount
  useEffect(() => {
    const storedLogs = localStorage.getItem('voice-chat-logs')
    if (storedLogs) {
      setLogs(JSON.parse(storedLogs))
    }
  }, [])

  // Save logs to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('voice-chat-logs', JSON.stringify(logs))
  }, [logs])

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
        if (audioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(audioRef.current.src)
        }
      }
    }
  }, [])

  const handleStartListening = async () => {
    if (!token) return

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      })

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          const formData = new FormData()
          formData.append('audio', e.data, 'audio.webm')

          apiClient.post('/api/v1/voice/transcribe', formData)
            .then(res => {
              const text = res.data.text || ''
              setTranscript(text)
              
              if (text) {
                sendMessage(text, true)
              }
            })
            .catch(err => {
              console.error('Transcription error:', err)
              setTranscript('[Transcription failed]')
            })
        }
      }

      mediaRecorder.onstop = () => {
        setIsListening(false)
        if (stream) {
          stream.getTracks().forEach(t => t.stop())
        }
      }

      mediaRecorder.start()
      setIsListening(true)
    } catch (err) {
      console.error('Microphone error:', err)
      setTranscript('[Microphone access denied]')
      setIsListening(false)
    }
  }

  const sendMessage = async (message: string, speak: boolean = true) => {
    if (!message.trim()) return
    setIsSending(true)
    setResponse('')

    try {
      const res = await apiClient.post('/api/v1/voice/chat', { message, speak })
      const aiText = res.data.text
      const audioData = res.data.audio_data
      const mimeType = res.data.mime_type

      setResponse(aiText)

      // Add to logs
      const newLog = {
        id: uuidv4(),
        user: message,
        ai: aiText,
        timestamp: new Date().toLocaleTimeString(),
        audioData: audioData,
        mimeType: mimeType
      }
      setLogs(prev => [...prev, newLog].slice(-50))

        // Play audio if available
        if (audioData && mimeType) {
          playAudio(audioData, mimeType)
        }
    } catch (err) {
      console.error('Chat error:', err)
      setResponse('[Failed to get response]')
    } finally {
      setIsSending(false)
    }
  }

  const hexToUint8Array = (hex: string): Uint8Array => {
    const len = hex.length / 2
    const arr = new Uint8Array(len)
    for (let i = 0; i < len; i++) {
      arr[i] = parseInt(hex.substr(i * 2, 2), 16)
    }
    return arr
  }

  const playAudio = (audioData: string, mimeType: string) => {
    try {
      if (audioRef.current) {
        audioRef.current.pause()
        if (audioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(audioRef.current.src)
        }
      }

      const uint8Array = hexToUint8Array(audioData)
      const audioBlob = new Blob([uint8Array as any], { type: mimeType })
      const audioUrl = URL.createObjectURL(audioBlob)
      
      const audio = new Audio(audioUrl)
      audioRef.current = audio
      
      audio.onended = () => {
        setIsSpeaking(false)
        URL.revokeObjectURL(audioUrl)
      }
      
      setIsSpeaking(true)
      audio.play().catch(err => console.error('Audio play error:', err))
    } catch (err) {
      console.error('Audio playback error:', err)
    }
  }

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (chatInput.trim()) {
      sendMessage(chatInput.trim(), true)
      setChatInput('')
    }
  }

  const stopListening = () => {
    setIsListening(false)
    setTranscript('')
  }

  const replayAudio = (audioData: string, mimeType: string) => {
    if (audioRef.current) {
      audioRef.current.pause()
      if (audioRef.current.src.startsWith('blob:')) {
        URL.revokeObjectURL(audioRef.current.src)
      }
    }
    playAudio(audioData, mimeType)
  }

  return (
    <div className="min-h-screen bg-dark-500 flex flex-col">
      <div className="border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary-500/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.2m5.618-4.016a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold gradient-text">Voice Chat</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={stopListening}
              disabled={!isListening}
              className="p-2 rounded-lg text-gray-400 hover:text-red-400 disabled:opacity-50 transition-colors"
              title="Stop listening"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L6 6m4-4l4 4m0 0l-4 4-4-4" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 flex-1 overflow-y-auto">
        {/* Transcript & Response Area */}
        <div className="mb-6 space-y-4">
          {transcript && (
            <div className="p-4 rounded-2xl border border-white/10 glass-bg-strong animate-fade-in">
              <h3 className="font-semibold mb-2 text-white">You said:</h3>
              <p className="text-lg text-gray-300 whitespace-pre-wrap">{transcript}</p>
            </div>
          )}

          {response && (
            <div className="p-4 rounded-2xl border border-white/10 glass-bg-strong animate-fade-in">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="font-semibold text-white">Sayali</h3>
                {isSpeaking && (
                  <span className="text-xs px-2 py-1 bg-primary-500/20 text-primary-400 rounded-full flex items-center gap-1">
                    <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse"></span>
                    Speaking
                  </span>
                )}
              </div>
              <p className="text-lg text-gray-200 whitespace-pre-wrap">{response}</p>
            </div>
          )}

          {!transcript && !response && (
            <div className="p-8 text-center text-gray-500">
              <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p className="text-lg">Start a conversation by talking or typing below</p>
            </div>
          )}
        </div>

        {/* Text Chat Input */}
        <form onSubmit={handleTextSubmit} className="mb-6 glass-bg-strong rounded-2xl border border-white/10 p-4 animate-slide-up">
          <div className="flex gap-3">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 input-field"
              disabled={isSending}
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isSending || !chatInput.trim() || !user}
              className="sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 flex items-center gap-2"
              title="Send message"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              {isSending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>

        {/* Chat Logs History */}
        <div className="glass-bg-strong rounded-2xl border border-white/10 overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between p-4 border-b border-white/10">
            <h3 className="font-semibold text-white">Chat History</h3>
            <button
              onClick={() => setLogs([])}
              className="text-xs text-gray-400 hover:text-primary-400 transition-colors"
              title="Clear history"
            >
              Clear
            </button>
          </div>
          
          {logs.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 text-sm">No chat history yet. Start talking or typing to create logs.</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
              {logs.slice().reverse().map((log) => (
                <div
                  key={log.id}
                  className="p-4 hover:bg-white/5 transition-colors animate-slide-up"
                >
                  <div className="mb-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-1 bg-primary-500/20 text-primary-400 rounded-full text-xs font-medium">You</span>
                      <span className="text-xs text-gray-500">{log.timestamp}</span>
                    </div>
                    <p className="text-gray-200">{log.user}</p>
                  </div>
                  <div className="ml-8">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium">Sayali</span>
                      {log.audioData && log.mimeType && (
                        <button
                          onClick={() => replayAudio(log.audioData!, log.mimeType!)}
                          disabled={isSpeaking}
                          className="p-1.5 glass-bg rounded-lg text-gray-400 hover:text-primary-400 hover:bg-primary-500/20 transition-colors disabled:opacity-50"
                          title="Replay audio"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </button>
                      )}
                    </div>
                    <p className="text-gray-200">{log.ai}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Voice Controls */}
        <div className="mt-6 p-6 rounded-2xl border border-white/10 glass-bg-strong animate-slide-up">
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <button
              onClick={handleStartListening}
              disabled={isListening || !navigator.mediaDevices}
              className="flex-1 sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-4 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
              title="Talk to Sayali"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{isListening ? 'Listening...' : 'Start Talking'}</span>
            </button>
            <button
              onClick={() => sendMessage('Hello! How can I help you?', true)}
              disabled={isSending || !user}
              className="sayali-button bg-gradient-to-r from-green-600 to-green-500 text-white px-6 py-4 rounded-xl hover:scale-105 transition-transform disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M9 16L12 21l3-5M5 10l5 5 5-5" />
              </svg>
              <span>Say Hi</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 text-center">
            Click 'Start Talking' and grant microphone access for voice conversation, or type messages above
          </p>
        </div>
      </div>
    </div>
  )
}