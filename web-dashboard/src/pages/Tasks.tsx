import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { apiClient } from '../utils/api'
import { useEffect, useState } from 'react'
import type { Task, TaskStats } from '../types'

function getStateConfig(state: string) {
  switch (state) {
    case 'completed': return { bg: 'bg-green-500/20', text: 'text-green-400', border: 'border-green-500/30' }
    case 'running': return { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' }
    case 'planned': return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' }
    case 'failed': return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' }
    default: return { bg: 'bg-gray-500/20', text: 'text-gray-400', border: 'border-gray-500/30' }
  }
}

export default function TasksPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState<Task[]>([])
  const [stats, setStats] = useState<TaskStats>({ total: 0, completed: 0, running: 0, pending: 0 })
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTaskDesc, setNewTaskDesc] = useState('')
  const [creating, setCreating] = useState(false)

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
    setCreating(true)
    try {
      await apiClient.post('/api/v1/tasks', { description: newTaskDesc, requires_approval: true })
      setShowCreateModal(false)
      setNewTaskDesc('')
      fetchTasks()
      fetchStats()
    } catch (error) {
      console.error('Failed to create task:', error)
    } finally {
      setCreating(false)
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
    if (!confirm('Delete this task?')) return
    try {
      await apiClient.delete(`/api/v1/tasks/${taskId}`)
      fetchTasks()
      fetchStats()
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-500 p-8 flex items-center justify-center animate-fade-in">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading tasks...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-slide-up">
        <div>
          <button
            onClick={() => navigate('/')}
            className="text-primary-400 hover:text-primary-300 transition-colors inline-flex items-center gap-2 mb-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m7 7l-7 7m7-7l7 7" /></svg>
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold gradient-text">Task Management</h1>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>
        {[
          { label: 'Total', value: stats.total, color: 'primary', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
          { label: 'Completed', value: stats.completed, color: 'green', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
          { label: 'Running', value: stats.running, color: 'blue', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
          { label: 'Pending', value: stats.pending, color: 'yellow', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' }
        ].map((stat, i) => (
          <div key={stat.label} className="stat-card card-hover" style={{ animationDelay: `${100 + i * 50}ms` }}>
            <div className="flex items-center justify-between mb-3">
              <div className="bg-primary-500/20 border-primary-500/30 p-3 rounded-xl">
                <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{stat.value}</p>
            <p className="text-gray-400 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tasks List */}
      <div className="glass-bg-strong rounded-2xl border border-white/10 overflow-hidden animate-slide-up" style={{ animationDelay: '200ms' }}>
        <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-2xl font-semibold">Your Tasks</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-xl hover:scale-105 transition-transform"
          >
            <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            New Task
          </button>
        </div>

        <div className="divide-y divide-white/5">
          {tasks.length === 0 ? (
            <div className="p-12 text-center">
              <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <h3 className="text-xl font-semibold mb-2">No tasks yet</h3>
              <p className="text-gray-400">Create your first task to get started</p>
            </div>
          ) : (
            tasks.map((task, index) => {
              const stateConfig = getStateConfig(task.state)
              return (
                <div key={task.id} className="p-4 hover:bg-white/5 transition-colors animate-slide-up" style={{ animationDelay: `${index * 30}ms` }}>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3 mb-2">
                        <div className={`${stateConfig.bg} ${stateConfig.border} px-3 py-1 rounded-full`}>
                          <span className={`text-xs font-medium ${stateConfig.text}`}>{task.state}</span>
                        </div>
                        <h3 className="font-semibold text-lg truncate">{task.description}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1 px-2 py-1 glass-bg rounded-lg">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.84.54l-1.45 1.45a6 6 0 01-7.84 0l-1.45 1.45a6 6 0 00-3.84-.54l-2.387.477a2 2 0 00-1.022.547" /></svg>
                          {task.assigned_agent || 'Unassigned'}
                        </span>
                        {task.error && <span className="text-red-400">{task.error}</span>}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button onClick={() => updateTask(task.id, 'completed')} className="px-4 py-2 glass-bg rounded-lg text-green-400 hover:bg-green-600 hover:text-white transition-colors text-sm font-medium">
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        Complete
                      </button>
                      <button onClick={() => updateTask(task.id, 'failed')} className="px-4 py-2 glass-bg rounded-lg text-red-400 hover:bg-red-600 hover:text-white transition-colors text-sm font-medium">
                        <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        Fail
                      </button>
                      <button onClick={() => deleteTask(task.id)} className="px-4 py-2 glass-bg rounded-lg text-gray-400 hover:bg-red-600 hover:text-red-400 transition-colors">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="glass-bg-strong p-6 rounded-2xl border border-white/10 w-full max-w-2xl animate-scale-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Create New Task</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-2 glass-bg rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <textarea placeholder="Describe your task in detail..." value={newTaskDesc} onChange={e => setNewTaskDesc(e.target.value)} className="input-field mb-4" rows={5} autoFocus />
            
            <div className="flex items-center gap-3 mb-4">
              <input type="checkbox" id="requiresApproval" defaultChecked className="w-4 h-4 text-primary-500 border-gray-600 rounded focus:ring-primary-500" />
              <label htmlFor="requiresApproval" className="text-gray-300 text-sm">
                Require approval before execution (recommended for complex tasks)
              </label>
            </div>

            <div className="flex space-x-3">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-3 glass-bg rounded-xl hover:bg-gray-600 transition-colors font-medium">
                Cancel
              </button>
              <button onClick={createTask} disabled={creating} className="flex-1 sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-3 rounded-xl hover:scale-105 transition-transform disabled:opacity-50">
                {creating ? 'Creating...' : 'Create Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
