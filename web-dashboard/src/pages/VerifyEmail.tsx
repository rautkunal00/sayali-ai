import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate, useLocation, Link } from 'react-router-dom'

export default function VerifyEmail() {
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const { verifyOtp, sendVerificationOtp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const emailParam = params.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
  }, [location])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    const otpValue = otp.join('')
    if (otpValue.length !== 6) {
      setError('Please enter the complete 6-digit code')
      return
    }

    setIsLoading(true)
    try {
      await verifyOtp(email, otpValue)
      navigate('/')
    } catch (err: any) {
      setError(err.message || 'Invalid or expired code')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    setError('')
    setIsResending(true)
    try {
      await sendVerificationOtp(email)
    } catch (err: any) {
      setError('Failed to resend code. Please try again.')
    } finally {
      setIsResending(false)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    if (value.length <= 1 && /^\d*$/.test(value)) {
      const newOtp = [...otp]
      newOtp[index] = value
      setOtp(newOtp)
      
      if (value && index < 5) {
        const nextInput = document.querySelector(`input[data-index="${index + 1}"]`) as HTMLInputElement
        if (nextInput) nextInput.focus()
      }
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && index > 0 && !otp[index]) {
      const prevInput = document.querySelector(`input[data-index="${index - 1}"]`) as HTMLInputElement
      if (prevInput) prevInput.focus()
    }
  }

  if (!email) {
    return (
      <div className="min-h-screen bg-dark-500 flex items-center justify-center p-4 animate-fade-in">
        <div className="w-full max-w-md">
          <div className="text-center glass-bg-strong p-8 rounded-2xl border border-white/10">
            <h1 className="text-2xl font-bold mb-4 gradient-text">Verify Your Email</h1>
            <p className="text-gray-400 mb-6">Enter your email to receive a verification code</p>
            <form onSubmit={(e) => { e.preventDefault(); if (email) handleResend(); }} className="space-y-4">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="you@example.com"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isResending}
                className="w-full sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white"
              >
                {isResending ? 'Sending...' : 'Send Verification Code'}
              </button>
            </form>
            <Link to="/login" className="block mt-4 text-sm text-primary-400 hover:text-primary-300">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-500 flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold mb-2 gradient-text">Verify Your Email</h1>
          <p className="text-gray-400">Enter the 6-digit code sent to {email}</p>
        </div>
        
        <div className="glass-bg-strong p-8 rounded-2xl border border-white/10 animate-scale-in">
          <form onSubmit={handleVerify} className="space-y-6">
            <div className="flex justify-center gap-3">
              {otp.map((digit, index) => (
                <input
                  key={index}
                  data-index={index}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(index, e.target.value)}
                  onKeyDown={e => handleKeyDown(index, e)}
                  onPaste={(e) => {
                    e.preventDefault()
                    const pasteData = e.clipboardData.getData('text')
                    const digits = pasteData.replace(/\D/g, '').split('')
                    digits.forEach((d, i) => {
                      if (i < 6) {
                        setOtp(o => {
                          const newOtp = [...o]
                          newOtp[i] = d
                          return newOtp
                        })
                      }
                    })
                  }}
                  className="input-field w-12 h-12 text-center text-xl font-semibold"
                  autoFocus={index === 0}
                />
              ))}
            </div>
            
            <button
              type="submit"
              disabled={isLoading}
              className="w-full sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white"
            >
              {isLoading ? 'Verifying...' : 'Verify Email'}
            </button>
          </form>
          
          <div className="mt-6">
            <button
              onClick={handleResend}
              disabled={isResending}
              className="text-sm text-primary-400 hover:text-primary-300"
            >
              {isResending ? 'Sending new code...' : 'Resend verification code'}
            </button>
          </div>
          
          <div className="mt-6 text-center text-sm text-gray-400">
            <Link to="/login" className="text-primary-400 hover:text-primary-300">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}