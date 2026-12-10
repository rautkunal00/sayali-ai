import { useAuth } from '../contexts/AuthContext'

export default function SettingsPage() {
  const { user } = useAuth()

  const settingsSections = [
    {
      title: 'AI Providers',
      icon: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l4-4z',
      items: [
        { label: 'FreeLLM API Key', value: '••••••••••••••••••••', env: 'FREELLM_API_KEY' },
        { label: 'FreeLLM Base URL', value: 'http://127.0.0.1:31415/v1', env: 'FREELLM_BASE_URL' },
        { label: 'OpenAI Compatible', value: 'Not configured', env: 'OPENAI_API_KEY' },
      ]
    },
    {
      title: 'Voice Services',
      icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h12m-12 0a7 7 0 017-7m0 0a7 7 0 017 7m-7-7H8',
      items: [
        { label: 'STT Engine', value: 'Whisper (Local)', env: 'WHISPER_MODEL_PATH' },
        { label: 'STT Model', value: 'base', env: 'WHISPER_MODEL_SIZE' },
        { label: 'TTS Engine', value: 'Piper', env: 'PIPER_MODEL_PATH' },
        { label: 'TTS Voice', value: 'en_US_lessac_high', env: 'PIPER_VOICE' },
        { label: 'OpenAI Whisper API', value: 'Not configured', env: 'WHISPER_API_KEY' },
      ]
    },
    {
      title: 'Database & Queue',
      icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4',
      items: [
        { label: 'Database', value: 'PostgreSQL (Port 5433)', env: 'DATABASE_URL' },
        { label: 'Redis Cache', value: 'Connected (Port 6379)', env: 'REDIS_URL' },
        { label: 'Migrations', value: 'Up to date', env: 'ALEMBIC' },
      ]
    },
    {
      title: 'Security',
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      items: [
        { label: 'JWT Secret', value: 'Configured', env: 'SECRET_KEY' },
        { label: 'Token Expiry', value: '7 days', env: 'ACCESS_TOKEN_EXPIRE_MINUTES' },
        { label: 'Password Hashing', value: 'Argon2', env: 'ARGON2' },
        { label: 'User Isolation', value: 'Enforced at DB level', env: 'RLS' },
      ]
    },
    {
      title: 'System Info',
      icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
      items: [
        { label: 'Version', value: '0.1.0', env: 'VERSION' },
        { label: 'Environment', value: 'Development', env: 'ENVIRONMENT' },
        { label: 'Python', value: '3.14+', env: 'PYTHON_VERSION' },
        { label: 'Node', value: '20+', env: 'NODE_VERSION' },
      ]
    }
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 animate-slide-up">
        <div>
          <button
            onClick={() => window.history.back()}
            className="text-primary-400 hover:text-primary-300 transition-colors inline-flex items-center gap-2 mb-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m7 7l-7 7m7 7l7 7" /></svg>
            Back to Dashboard
          </button>
          <h1 className="text-3xl font-bold gradient-text">Settings</h1>
          <p className="text-gray-400 mt-1">Configure your Sayali AI ecosystem</p>
        </div>
      </div>

      {/* User Profile */}
      <div className="glass-bg-strong rounded-2xl border border-white/10 p-6 mb-8 animate-slide-up">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-2xl shadow-[0_0_30px_rgba(14,165,233,0.4)]">
            {user?.full_name?.[0] || user?.email?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{user?.full_name || 'User'}</h2>
            <p className="text-gray-400">{user?.email}</p>
            <div className="flex items-center gap-4 mt-4 text-sm text-gray-400">
              <span className="flex items-center gap-1 px-3 py-1 glass-bg rounded-full">
                <span className="w-2 h-2 rounded-full bg-green-400"></span>
                Active
              </span>
              <span>Role: <span className="text-gray-300 ml-1 capitalize">{user?.role || 'user'}</span></span>
              <span>Member since: <span className="text-gray-300 ml-1">2024</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
        {settingsSections.map((section, sectionIndex) => (
          <div key={section.title} className="glass-bg-strong rounded-2xl border border-white/10 p-6 card-hover animate-slide-up" style={{ animationDelay: `${sectionIndex * 100}ms` }}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary-500/20 border border-primary-500/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={section.icon} />
                </svg>
              </div>
              <h3 className="text-xl font-semibold">{section.title}</h3>
            </div>
            <div className="space-y-4">
              {section.items.map((item, i) => (
                <div key={i} className="glass-bg rounded-xl p-4 border border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-300 truncate">{item.label}</p>
                      <p className="text-xs text-gray-500 font-mono">{item.env}</p>
                    </div>
                    <span className="px-3 py-1 glass-bg rounded-lg text-sm text-gray-300 whitespace-nowrap">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Environment Files Info */}
      <div className="mt-12 animate-slide-up" style={{ animationDelay: '300ms' }}>
        <div className="glass-bg-strong rounded-2xl border border-white/10 p-8">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
            <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" /></svg>
            Environment Configuration
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: '.env (Local)',
                desc: 'Actual credentials for local development. Never committed to Git. Overrides all defaults.',
                icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
                colorClass: 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
              },
              {
                title: '.env.example',
                desc: 'Template with placeholders. Committed to Git for reference. Copy to .env and fill in values.',
                icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
                colorClass: 'bg-sky-500/20 border-sky-500/30 text-sky-400'
              },
              {
                title: 'docker-compose.yml',
                desc: 'Container orchestration for production. Uses environment variables for all secrets.',
                icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
                colorClass: 'bg-amber-500/20 border-amber-500/30 text-amber-400'
              }
            ].map((item, i) => (
              <div key={i} className="glass-bg rounded-2xl p-6 card-hover">
                <div className={`w-12 h-12 rounded-xl ${item.colorClass} flex items-center justify-center mb-4 border`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                  </svg>
                </div>
                <h4 className="font-semibold mb-2">{item.title}</h4>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
