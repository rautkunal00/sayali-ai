import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../utils/api'
import type { User, AuthContextType } from '../types'

const GUEST_USER: User = {
  id: 'guest',
  email: 'guest@sayali.local',
  full_name: 'Guest User',
  is_active: true,
  is_verified: true,
  is_superuser: false,
  role: 'guest'
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(GUEST_USER)
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (token) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
      apiClient.get('/api/v1/users/me')
        .then(res => setUser(res.data))
        .catch(() => {
          localStorage.removeItem('token')
          setToken(null)
          setUser(GUEST_USER)
        })
    } else {
      setUser(GUEST_USER)
    }
  }, [token])

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      const formData = new URLSearchParams()
      formData.append('username', email)
      formData.append('password', password)
      const response = await apiClient.post('/api/v1/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      })
      const { access_token } = response.data
      localStorage.setItem('token', access_token)
      setToken(access_token)
      
      const userRes = await apiClient.get('/api/v1/users/me')
      setUser(userRes.data)
    } catch (err: any) {
      const detail = err.response?.data?.detail || 'Login failed'
      if (detail.includes('verify your email')) {
        navigate(`/verify-email?email=${encodeURIComponent(email)}`)
      }
      throw new Error(detail)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(GUEST_USER)
  }

  const sendVerificationOtp = async (email: string) => {
    await apiClient.post('/api/v1/auth/send-verification-otp', { email })
  }

  const verifyOtp = async (email: string, otp: string) => {
    const response = await apiClient.post('/api/v1/auth/verify-otp', { email, otp })
    const { access_token } = response.data
    localStorage.setItem('token', access_token)
    setToken(access_token)
    
    const userRes = await apiClient.get('/api/v1/users/me')
    setUser(userRes.data)
  }

  const register = async (email: string, password: string, fullName?: string) => {
    setIsLoading(true)
    try {
      await apiClient.post('/api/v1/auth/register', {
        email,
        password,
        full_name: fullName
      })
      await apiClient.post('/api/v1/auth/send-verification-otp', { email })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, register, sendVerificationOtp, verifyOtp, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}