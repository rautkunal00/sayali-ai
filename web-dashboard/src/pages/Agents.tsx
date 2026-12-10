import { useAuth } from '../contexts/AuthContext'

interface Agent {
  id: string
  name: string
  type: string
  description: string
  capabilities: string[]
  status: 'active' | 'idle' | 'error'
  lastActive: string
}

const agentsData = [
  { id: 'llm-agent', name: 'LLM Agent', type: 'General Purpose', description: 'General-purpose reasoning agent for planning, analysis, code generation, and text tasks', capabilities: ['Text Generation', 'Planning', 'Code Generation', 'Analysis', 'Reasoning'], status: 'active' as const, lastActive: '2 minutes ago' },
  { id: 'planner-agent', name: 'Planner Agent', type: 'Task Decomposition', description: 'Specialized in breaking down complex goals into executable step-by-step plans with dependency resolution', capabilities: ['Task Decomposition', 'Dependency Resolution', 'Scheduling', 'Resource Planning'], status: 'active' as const, lastActive: '5 minutes ago' },
  { id: 'desktop-agent', name: 'Desktop Agent', type: 'Computer Control', description: 'Controls local computer for automation: screenshots, mouse/keyboard input, PowerShell execution', capabilities: ['Screenshot Capture', 'Mouse Control', 'Keyboard Input', 'PowerShell', 'Window Management'], status: 'idle' as const, lastActive: '1 hour ago' },
  { id: 'voice-agent', name: 'Voice Agent', type: 'Speech Processing', description: 'Handles speech-to-text (Whisper) and text-to-speech (Piper) for voice interaction', capabilities: ['Speech-to-Text', 'Text-to-Speech', 'Voice Commands', 'Multi-language'], status: 'active' as const, lastActive: '30 seconds ago' },
  { id: 'memory-agent', name: 'Memory Agent', type: 'Knowledge Management', description: 'Manages persistent memory storage, retrieval, and semantic search across conversations', capabilities: ['Semantic Search', 'Memory Storage', 'Context Retrieval', 'Fact Extraction'], status: 'active' as const, lastActive: '1 minute ago' }
]

export default function AgentsPage() {
  const { user } = useAuth()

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
          <h1 className="text-3xl font-bold gradient-text">AI Agents</h1>
          <p className="text-gray-400 mt-1">Manage and monitor your AI workforce</p>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 animate-slide-up">
        <div className="stat-card card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-sky-500/20 border-sky-500/30 p-3 rounded-xl">
              <svg className="w-5 h-5 text-sky-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.84.54l-1.45 1.45a6 6 0 01-7.84 0l-1.45-1.45a6 6 0 00-3.84-.54l-2.387.477a2 2 0 00-1.022.547" /></svg>
            </div>
          </div>
          <p className="text-3xl font-bold mb-1">5</p>
          <p className="text-gray-400 text-sm">Total Agents</p>
        </div>
        <div className="stat-card card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-green-500/20 border-green-500/30 p-3 rounded-xl">
              <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
          </div>
          <p className="text-3xl font-bold mb-1">4</p>
          <p className="text-gray-400 text-sm">Active</p>
        </div>
        <div className="stat-card card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-yellow-500/20 border-yellow-500/30 p-3 rounded-xl">
              <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </div>
          </div>
          <p className="text-3xl font-bold mb-1">1</p>
          <p className="text-gray-400 text-sm">Idle</p>
        </div>
        <div className="stat-card card-hover">
          <div className="flex items-center justify-between mb-3">
            <div className="bg-amber-500/20 border-amber-500/30 p-3 rounded-xl">
              <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
            </div>
          </div>
          <p className="text-3xl font-bold mb-1">23</p>
          <p className="text-gray-400 text-sm">Total Capabilities</p>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
        {agentsData.map((agent, index) => (
          <div key={agent.id} className="glass-bg-strong rounded-2xl border border-white/10 p-6 card-hover animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
            <div className="flex items-start justify-between mb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center shadow-[0_0_30px_rgba(14,165,233,0.3)]">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.84.54l-1.45 1.45a6 6 0 01-7.84 0l-1.45-1.45a6 6 0 00-3.84-.54l-2.387.477a2 2 0 00-1.022.547" />
                </svg>
              </div>
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${agent.status === 'active' ? 'bg-green-500/20 border-green-500/30' : agent.status === 'idle' ? 'bg-yellow-500/20 border-yellow-500/30' : 'bg-red-500/20 border-red-500/30'}`}>
                <span className={`w-2 h-2 rounded-full ${agent.status === 'active' ? 'bg-green-400' : agent.status === 'idle' ? 'bg-yellow-400' : 'bg-red-400'}`}></span>
                <span className="text-xs font-medium capitalize">{agent.status}</span>
              </div>
            </div>

            <h3 className="text-xl font-semibold mb-2">{agent.name}</h3>
            <p className="text-gray-400 text-sm mb-4">{agent.description}</p>

            <div className="mb-4">
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">Capabilities</h4>
              <div className="flex flex-wrap gap-2">
                {agent.capabilities.map((cap, i) => (
                  <span key={i} className="badge bg-primary-500/20 text-primary-400">{cap}</span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-sm text-gray-400">
              <span>Type: <span className="text-gray-300 ml-1">{agent.type}</span></span>
              <span>Last active: <span className="text-gray-300 ml-1">{agent.lastActive}</span></span>
            </div>
          </div>
        ))}
      </div>

      {/* How It Works */}
      <div className="mt-12 animate-slide-up" style={{ animationDelay: '300ms' }}>
        <div className="glass-bg-strong rounded-2xl border border-white/10 p-8">
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-3">
            <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            How Agent Delegation Works
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              { step: 1, title: 'Task Received', desc: 'Orchestrator receives task and analyzes requirements', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
              { step: 2, title: 'Plan Created', desc: 'Planner agent decomposes task into executable steps', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4' },
              { step: 3, title: 'Agents Assigned', desc: 'Steps matched to agents based on capabilities', icon: 'M12 4v16m8-8H4' },
              { step: 4, title: 'Execution', desc: 'Agents execute steps with retry logic and error handling', icon: 'M13 10V3L4 14h7v7l9-11h-7z' }
            ].map((item, i) => (
              <div key={i} className="glass-bg rounded-2xl p-6 text-center card-hover">
                <div className="w-14 h-14 rounded-2xl bg-primary-500/20 border border-primary-500/30 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div className="text-3xl font-bold text-primary-400 mb-2">{item.step}</div>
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
