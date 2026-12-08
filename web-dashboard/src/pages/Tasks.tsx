import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../utils/api'
import { useEffect, useState } from 'react'
import type { Task, TaskStats } from '../types'

export default function TasksPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[]>([])
  const [stats, setStats] = useState<TaskStats>({ total: 0, completed: 0, running: 0, pending: 0 })
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTaskDesc, setNewTaskDesc] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchTasks()
    fetchStats()
  }, [user, navigate])

  const fetchTasks = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get<Task[]>('/api/v1/tasks')
      setTasks(res.data)
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await apiClient.get<TaskStats>('/api/v1/tasks/stats')
      setStats(res.data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  const createTask = async () => {
    if (!newTaskDesc.trim()) return
    try {
      await apiClient.post('/api/v1/tasks', { description: newTaskDesc })
      setShowCreateModal(false)
      setNewTaskDesc('')
      fetchTasks()
      fetchStats()
    } catch (error) {
      console.error('Failed to create task:', error)
    }
  }

  const updateTask = async (taskId: string, state: string) => {
    try {
      await apiClient.patch(`/api/v1/tasks/${taskId}`, { state })
      fetchTasks()
      fetchStats()
    } catch (error) {
      console.error('Failed to update task:', error)
    }
  }

  const deleteTask = async (taskId: string) => {
    try {
      await apiClient.delete(`/api/v1/tasks/${taskId}`)
      fetchTasks()
      fetchStats()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  const getStateColor = (state: string) => {
    switch (state) {
      case 'completed': return 'bg-green-500/20 text-green-400'
      case 'running': return 'bg-blue-500/20 text-blue-400'
      case 'planned': return 'bg-yellow-500/20 text-yellow-400'
      default: return 'bg-gray-500/20 text-gray-400'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-500 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading tasks...</p>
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
          <h1 className="text-3xl font-bold gradient-text mt-2">Tasks</h1>
        </div>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="glass-bg p-4 rounded-lg text-center">
          <p className="text-3xl font-bold text-primary-400">{stats.total}</p>
          <p className="text-sm text-gray-400">Total</p>
        </div>
        <div className="glass-bg p-4 rounded-lg text-center">
          <p className="text-3xl font-bold text-green-400">{stats.completed}</p>
          <p className="text-sm text-gray-400">Completed</p>
        </div>
        <div className="glass-bg p-4 rounded-lg text-center">
          <p className="text-3xl font-bold text-blue-400">{stats.running}</p>
          <p className="text-sm text-gray-400">Running</p>
        </div>
        <div className="glass-bg p-4 rounded-lg text-center">
          <p className="text-3xl font-bold text-yellow-400">{stats.pending}</p>
          <p className="text-sm text-gray-400">Pending</p>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Your Tasks</h2>
        <button
          onClick={() => setShowCreateModal(true)}
          className="sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-lg hover:scale-105 transition-transform"
        >
          + New Task
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.length === 0 ? (
          <div className="glass-bg p-8 rounded-lg text-center col-span-full">
            <p className="text-gray-400">No tasks yet. Create your first task!</p>
          </div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className="neumorphic-card p-4 rounded-lg">
              <div className="flex justify-between items-start mb-2">
                <span className={`px-2 py-1 text-xs font-medium rounded ${getStateColor(task.state)}`}>
                  {task.state}
                </span>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-red-400 hover:text-red-300"
                >
                  ×
                </button>
              </div>
              <p className="text-gray-200 mb-3">{task.description}</p>
              {task.assigned_agent && (
                <p className="text-sm text-gray-400 mb-2">Agent: {task.assigned_agent}</p>
              )}
              {task.error && (
                <p className="text-sm text-red-400 mb-2">Error: {task.error}</p>
              )}
              <div className="flex space-x-2 mt-3">
                {task.state !== 'completed' && task.state !== 'failed' && (
                  <button
                    onClick={() => updateTask(task.id, 'running')}
                    className="flex-1 px-3 py-1 text-sm glass-bg rounded text-primary-400 hover:bg-primary-600 transition-colors"
                  >
                    Run
                  </button>
                )}
                {task.state === 'running' && (
                  <button
                    onClick={() => updateTask(task.id, 'completed')}
                    className="flex-1 px-3 py-1 text-sm glass-bg rounded text-green-400 hover:bg-green-600 transition-colors"
                  >
                    Complete
                  </button>
                )}
                <button
                  onClick={() => updateTask(task.id, 'failed')}
                  className="flex-1 px-3 py-1 text-sm glass-bg rounded text-red-400 hover:bg-red-600 transition-colors"
                >
                  Fail
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="glass-bg p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Create New Task</h3>
            <textarea
              value={newTaskDesc}
              onChange={e => setNewTaskDesc(e.target.value)}
              placeholder="Describe your task..."
              className="w-full p-3 glass-bg rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={4}
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-4 py-2 glass-bg rounded hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createTask}
                className="flex-1 sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-2 rounded hover:scale-105 transition-transform"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}