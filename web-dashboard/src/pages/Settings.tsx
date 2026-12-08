import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { apiClient } from '../utils/api'

interface Setting {
  id: string;
  name: string;
  value: unknown;
  type: 'toggle' | 'select' | 'text';
  options?: string[];
  description?: string;
}

export default function SettingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [settings, setSettings] = useState<Setting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    fetchSettings()
  }, [user, navigate])

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get<Setting[]>('/api/v1/settings')
      if (res.data && res.data.length > 0) {
        setSettings(res.data)
      } else {
        setSettings([
          { id: 'dark-mode', name: 'Dark Mode', value: true, type: 'toggle', description: 'Enable dark theme' },
          { id: 'notifications', name: 'Notifications', value: true, type: 'toggle', description: 'Enable push notifications' },
          { id: 'theme', name: 'Theme', value: 'gradient', type: 'select', options: ['light', 'dark', 'gradient'], description: 'Color theme' },
        ])
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
      setSettings([
        { id: 'dark-mode', name: 'Dark Mode', value: true, type: 'toggle', description: 'Enable dark theme' },
        { id: 'notifications', name: 'Notifications', value: true, type: 'toggle', description: 'Enable push notifications' },
        { id: 'theme', name: 'Theme', value: 'gradient', type: 'select', options: ['light', 'dark', 'gradient'], description: 'Color theme' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const updateSetting = async (id: string, value: unknown) => {
    setSaving(true)
    try {
      await apiClient.patch(`/api/v1/settings/${id}`, { value })
      setSettings(prev => prev.map(s => s.id === id ? { ...s, value } : s))
    } catch (error) {
      console.error('Failed to update setting:', error)
    } finally {
      setSaving(false)
    }
  }

  const saveAllSettings = async () => {
    setSaving(true)
    try {
      for (const setting of settings) {
        await updateSetting(setting.id, setting.value)
      }
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-500 p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading settings...</p>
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
          <h1 className="text-3xl font-bold gradient-text mt-2">Settings</h1>
        </div>
        
        <button
          onClick={saveAllSettings}
          disabled={saving}
          className="sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-lg hover:scale-105 transition-transform disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save All'}
        </button>
      </nav>

      <div className="max-w-2xl">
        <div className="space-y-4">
          {settings.map(setting => (
            <div key={setting.id} className="neumorphic-card p-6 rounded-lg">
              <h3 className="text-lg font-semibold mb-2">{setting.name}</h3>
              {setting.description && (
                <p className="text-sm text-gray-400 mb-4">{setting.description}</p>
              )}
              
              {setting.type === 'toggle' && (
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-gray-200">Enabled</span>
                  <button
                    onClick={() => updateSetting(setting.id, !setting.value as boolean)}
                    className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors ${
                      (setting.value as boolean) ? 'bg-primary-600' : 'bg-gray-600'
                    }`}
                  >
                    <span className={`absolute left-1 top-1 w-5 h-5 rounded-full bg-white transition-transform ${
                      (setting.value as boolean) ? 'translate-x-6' : 'translate-x-1'
                    }`}></span>
                  </button>
                </label>
              )}
              
              {setting.type === 'select' && setting.options && (
                <select
                  value={setting.value as string}
                  onChange={e => updateSetting(setting.id, e.target.value)}
                  className="w-full glass-bg rounded-lg p-3 mt-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  {setting.options.map(opt => (
                    <option key={opt} value={opt} className="bg-dark-600 text-gray-200">
                      {opt.charAt(0).toUpperCase() + opt.slice(1)}
                    </option>
                  ))}
                </select>
              )}
              
              {setting.type === 'text' && (
                <input
                  type="text"
                  value={setting.value as string}
                  onChange={e => updateSetting(setting.id, e.target.value)}
                  className="w-full glass-bg rounded-lg p-3 mt-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}