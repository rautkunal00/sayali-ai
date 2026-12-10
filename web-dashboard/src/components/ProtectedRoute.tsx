import { useAuth } from '../contexts/AuthContext'
import { ReactNode } from 'react'

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  
  // Allow rendering page (with guest fallback if unauthenticated)
  if (!user) {
    return (
      <div className="min-h-screen bg-dark-500 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading ecosystem...</p>
        </div>
      </div>
    )
  }
  
  return <>{children}</>
}