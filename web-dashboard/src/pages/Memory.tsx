import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { apiClient } from '../utils/api'
import type { MemoryItem } from '../types'

export default function MemoryPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [memory, setMemory] = useState<MemoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchMemory()
  }, [user, navigate])

  const fetchMemory = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get<MemoryItem[]>('/api/v1/memory')
      setMemory(res.data || [])
    } catch (error) {
      console.error('Failed to fetch memory:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredMemory = memory.filter(item =>
    item.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.type.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-500 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading memory...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-500 p-8">
      <nav className="flex justify-between items-center mb-8">
        <div>
          <button
            onClick={() => navigate('/')}
            className="text-primary-400 hover:text-primary-300 transition-colors"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold gradient-text mt-2">Memory</h1>
        </div>
      </nav>

      <div className="mb-6">
        <div className="glass-bg rounded-lg p-4">
          <input
            type="text"
            placeholder="Search memory..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-dark-500/50 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
      </div>

      <div className="glass-bg rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">Your AI Memory</h2>
        
        {memory.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400">No memory items yet. Start by creating tasks!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMemory.map(item => (
              <div key={item.id} className="neumorphic-card p-4 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <span className="px-2 py-1 text-xs font-medium rounded glass-bg">
                    {item.type}
                  </span>
                  <span className="text-xs text-gray-500">
                    {item.created_at ? new Date(item.created_at).toLocaleString() : 'Unknown'}
                  </span>
                </div>
                <p className="text-gray-200">{item.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}