import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { apiClient } from '../utils/api'

interface Agent {
  id: string;
  name: string;
  type: string;
  status: string;
  capabilities: string[];
  current_task?: string;
  last_active?: string;
}

export default function AgentsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [showAssignModal, setShowAssignModal] = useState<{ agent: Agent | null } | null>(null)
  const [selectedTask, setSelectedTask] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchAgents()
  }, [user, navigate])

  const fetchAgents = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get<Agent[]>('/api/v1/agents')
      if (res.data && res.data.length > 0) {
        setAgents(res.data)
      } else {
        setAgents([
          { id: 'freellm-agent', name: 'FreeLLM Agent', type: 'llm', status: 'online', capabilities: ['text-generation', 'planning'] },
          { id: 'local-agent', name: 'Local Agent', type: 'local', status: 'online', capabilities: ['file-operations', 'system-commands'] },
        ])
      }
    } catch (error) {
      console.error('Failed to fetch agents:', error)
      setAgents([
        { id: 'freellm-agent', name: 'FreeLLM Agent', type: 'llm', status: 'online', capabilities: ['text-generation', 'planning'] },
        { id: 'local-agent', name: 'Local Agent', type: 'local', status: 'online', capabilities: ['file-operations', 'system-commands'] },
      ])
    } finally {
      setLoading(false)
    }
  }

  const assignTask = async () => {
    if (!selectedTask || !showAssignModal?.agent) return
    
    try {
      await apiClient.post(`/api/v1/agents/${showAssignModal.agent.id}/assign`, {
        task: selectedTask
      })
      setShowAssignModal(null)
      setSelectedTask('')
      // Refresh agents
      fetchAgents()
    } catch (error) {
      console.error('Failed to assign task:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-500 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading agents...</p>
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
          <h1 className="text-3xl font-bold gradient-text mt-2">Agents</h1>
        </div>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map(agent => (
          <div key={agent.id} className="neumorphic-card p-6 rounded-lg">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-semibold">{agent.name}</h3>
              <span className={`px-2 py-1 text-xs font-medium rounded glass-bg ${agent.status === 'online' ? 'text-green-400' : 'text-gray-400'}`}>
                {agent.status}
              </span>
            </div>
            
            <p className="text-sm text-primary-400 mb-4">{agent.type} agent</p>
            
            <div className="mb-4">
              <p className="text-sm text-gray-400 mb-2">Capabilities:</p>
              <div className="flex flex-wrap gap-2">
                {agent.capabilities.map(cap => (
                  <span key={cap} className="text-xs glass-bg px-2 py-1 rounded text-gray-300">
                    {cap}
                  </span>
                ))}
              </div>
            </div>

            {agent.current_task && (
              <div className="mb-4">
                <p className="text-sm text-gray-400 mb-1">Current Task:</p>
                <p className="text-sm glass-bg p-2 rounded">{agent.current_task}</p>
              </div>
            )}

            <button
              onClick={() => setShowAssignModal({ agent })}
              className="w-full sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-2 rounded-lg hover:scale-105 transition-transform"
            >
              Assign Task
            </button>
          </div>
        ))}
      </div>

      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-bg p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Assign Task to {showAssignModal.agent?.name}</h3>
            <textarea
              value={selectedTask}
              onChange={e => setSelectedTask(e.target.value)}
              placeholder="Describe the task to assign..."
              className="w-full p-3 glass-bg rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={4}
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowAssignModal(null)}
                className="flex-1 px-4 py-2 glass-bg rounded hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={assignTask}
                className="flex-1 sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-2 rounded hover:scale-105 transition-transform"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}