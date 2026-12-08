import { useAuth } from '../contexts/AuthContext'

export default function Dashboard() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-dark-500 p-8">
      <nav className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold gradient-text">Sayali AI Dashboard</h1>
        <div className="flex items-center space-x-4">
          <span className="text-gray-300">Welcome, {user?.full_name || user?.email}</span>
          <button
            onClick={() => logout()}
            className="px-4 py-2 glass-bg rounded-lg hover:bg-primary-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </nav>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="neumorphic-card p-6">
          <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white">
              New Task
            </button>
            <button className="w-full glass-bg rounded-lg p-3 text-left hover:scale-105 transition-transform">
              View Tasks
            </button>
            <button className="w-full glass-bg rounded-lg p-3 text-left hover:scale-105 transition-transform">
              View Memory
            </button>
          </div>
        </div>
        
        <div className="neumorphic-card p-6 col-span-2">
          <h3 className="text-lg font-medium mb-4">AI Status</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="glass-bg p-4 rounded-lg text-center">
              <p className="text-3xl font-bold text-primary-400">✓</p>
              <p className="text-sm text-gray-400">Auth</p>
            </div>
            <div className="glass-bg p-4 rounded-lg text-center">
              <p className="text-3xl font-bold text-primary-400">✓</p>
              <p className="text-sm text-gray-400">Database</p>
            </div>
            <div className="glass-bg p-4 rounded-lg text-center">
              <p className="text-3xl font-bold text-yellow-400">⚡</p>
              <p className="text-sm text-gray-400">AI Provider</p>
            </div>
            <div className="glass-bg p-4 rounded-lg text-center">
              <p className="text-3xl font-bold text-primary-400">✓</p>
              <p className="text-sm text-gray-400">Desktop</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}