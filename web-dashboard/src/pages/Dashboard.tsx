import { useAuth } from '../contexts/AuthContext'
import { Link } from 'react-router-dom'

const statColorMap: Record<string, string> = {
  sky: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
  emerald: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
  cyan: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
  teal: 'bg-teal-500/10 border-teal-500/20 text-teal-400',
  amber: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
  rose: 'bg-rose-500/10 border-rose-500/20 text-rose-400',
}

export default function Dashboard() {
  const { user } = useAuth()

  const stats = [
    { label: 'Total Tasks', value: '24', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4', color: 'sky', change: '+12%', trend: 'up' },
    { label: 'Completed', value: '18', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'emerald', change: '+8%', trend: 'up' },
    { label: 'Running', value: '3', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'cyan', change: '-2%', trend: 'down' },
    { label: 'Memory Items', value: '156', icon: 'M8 7h12m0 0l4-4m-4 4v18m-4-4h-12a2 2 0 01-2-2V9a2 2 0 012-2h12m-4 0v18m-4-4l-4 4m4-4v18', color: 'teal', change: '+23%', trend: 'up' }
  ]

  const quickActions = [
    { label: 'Create Task', desc: 'Start a new automation', icon: 'M12 6v6m0 0v6m0-6h6m-6 0H6', href: '/tasks', badgeColor: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
    { label: 'Add Memory', desc: 'Store knowledge', icon: 'M12 4v16m8-8H4', href: '/memory', badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    { label: 'Voice Chat', desc: 'Talk to Sayali', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h12m-12 0a7 7 0 017-7m0 0a7 7 0 017 7m-7-7H8', href: '/voice-chat', badgeColor: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
    { label: 'Agents', desc: 'Manage AI workers', icon: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.84.54l-1.45 1.45a6 6 0 01-7.84 0l-1.45-1.45a6 6 0 00-3.84-.54l-2.387.477a2 2 0 00-1.022.547', href: '/agents', badgeColor: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20' },
    { label: 'Desktop Control', desc: 'Control your PC', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z', href: '/desktop', badgeColor: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    { label: 'User Guide', desc: 'Learn & explore', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z', href: '/guide', badgeColor: 'bg-slate-500/10 text-slate-300 border-slate-500/20' }
  ]

  return (
    <div className="animate-fade-in space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-slide-up">
        <div>
          <h1 className="text-3xl font-bold gradient-text">Welcome back, {user?.full_name?.split(' ')[0] || 'User'}</h1>
          <p className="text-gray-400 mt-1">Here's what's happening with your AI ecosystem</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-4 py-2 glass-bg rounded-xl text-xs font-medium text-emerald-400 border border-emerald-500/20">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>All Systems Operational</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-slide-up" style={{ animationDelay: '100ms' }}>
        {stats.map((stat, i) => (
          <div key={stat.label} className="glass-bg-strong rounded-2xl border border-white/10 p-5 card-hover" style={{ animationDelay: `${100 + i * 50}ms` }}>
            <div className="flex items-start justify-between mb-3">
              <div className={`p-3 rounded-xl border ${statColorMap[stat.color] || statColorMap.sky}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                </svg>
              </div>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${stat.trend === 'up' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                {stat.change}
              </span>
            </div>
            <p className="text-2xl sm:text-3xl font-bold mb-1">{stat.value}</p>
            <p className="text-gray-400 text-xs sm:text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions & System Status */}
      <div className="grid lg:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: '200ms' }}>
        {/* Quick Actions (2 cols) */}
        <div className="lg:col-span-2 glass-bg-strong rounded-2xl border border-white/10 p-6">
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2 text-white">
            <svg className="w-6 h-6 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 gap-4">
            {quickActions.map((action, i) => (
              <Link
                key={action.label}
                to={action.href}
                className="group glass-bg rounded-2xl p-5 border border-white/10 transition-all duration-300 hover:scale-[1.02] hover:border-sky-500/30 hover:shadow-lg flex flex-col justify-between"
                style={{ animationDelay: `${300 + i * 50}ms` }}
              >
                <div>
                  <div className={`w-11 h-11 rounded-xl p-2.5 mb-3 border ${action.badgeColor} flex items-center justify-center transition-transform group-hover:scale-110`}>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.icon} />
                    </svg>
                  </div>
                  <h3 className="font-semibold text-white mb-1 group-hover:text-sky-400 transition-colors">{action.label}</h3>
                  <p className="text-gray-400 text-xs leading-relaxed">{action.desc}</p>
                </div>
                <div className="mt-4 flex items-center text-xs font-medium text-sky-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Open</span>
                  <svg className="w-3.5 h-3.5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* System Status (1 col) */}
        <div className="space-y-6">
          <div className="glass-bg-strong rounded-2xl border border-white/10 p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 text-white">
              <svg className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              System Health
            </h2>
            <div className="space-y-3">
              {[
                { label: 'API Backend', status: 'healthy', detail: 'Port 8001 • SQLite Mode' },
                { label: 'Local Whisper STT', status: 'healthy', detail: 'Models Ready' },
                { label: 'Local Piper TTS', status: 'healthy', detail: 'Audio Streaming' },
                { label: 'Desktop Agent', status: 'healthy', detail: 'PowerShell Ready' },
                { label: 'Memory Backend', status: 'healthy', detail: 'Chroma Vector DB' },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between p-3 glass-bg rounded-xl border border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <div>
                      <p className="font-medium text-xs text-gray-200">{item.label}</p>
                      <p className="text-[11px] text-gray-400">{item.detail}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Online
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Log */}
          <div className="glass-bg-strong rounded-2xl border border-white/10 p-6">
            <h2 className="text-lg font-semibold mb-3 flex items-center gap-2 text-white">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recent Activity
            </h2>
            <div className="space-y-2.5">
              {[
                { time: '2 min ago', action: 'Voice Session', detail: 'Whisper STT processed input', color: 'bg-emerald-400' },
                { time: '15 min ago', action: 'Memory Sync', detail: 'Knowledge item stored', color: 'bg-sky-400' },
                { time: '1 hour ago', action: 'System Init', detail: 'Ecosystem services initialized', color: 'bg-cyan-400' }
              ].map((activity, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 glass-bg rounded-xl text-xs">
                  <div className={`w-2 h-2 rounded-full ${activity.color}`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-200 truncate">{activity.action}</p>
                    <p className="text-gray-400 text-[11px] truncate">{activity.detail}</p>
                  </div>
                  <span className="text-[10px] text-gray-400">{activity.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
