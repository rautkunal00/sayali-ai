import { apiClient } from '../utils/api'
import { useEffect, useState } from 'react'
import type { MemoryItem } from '../types'

export default function MemoryPage() {
  const [memories, setMemories] = useState<MemoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [newMemory, setNewMemory] = useState({ content: '', type: 'note', tags: '' })
  const [creating, setCreating] = useState(false)
  const [memoryTypes] = useState(['note', 'fact', 'preference', 'task_context', 'code_snippet'])

  useEffect(() => {
    fetchMemories()
  }, [])

  const fetchMemories = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get<MemoryItem[]>('/api/v1/memory')
      setMemories(res.data)
    } catch (error) {
      console.error('Failed to fetch memories:', error)
    } finally {
      setLoading(false)
    }
  }

  const addMemory = async () => {
    if (!newMemory.content.trim()) return
    setCreating(true)
    try {
      await apiClient.post('/api/v1/memory', { content: newMemory.content, memory_type: newMemory.type })
      setShowAddModal(false)
      setNewMemory({ content: '', type: 'note', tags: '' })
      fetchMemories()
    } catch (error) {
      console.error('Failed to add memory:', error)
    } finally {
      setCreating(false)
    }
  }

  const deleteMemory = async (id: string) => {
    if (!confirm('Delete this memory?')) return
    try {
      await apiClient.delete(`/api/v1/memory/${id}`)
      fetchMemories()
    } catch (error) {
      console.error('Failed to delete memory:', error)
    }
  }

  const searchMemories = async () => {
    if (!searchQuery.trim()) {
      fetchMemories()
      return
    }
    try {
      const res = await apiClient.get<MemoryItem[]>(`/api/v1/memory?query=${encodeURIComponent(searchQuery)}`)
      setMemories(res.data)
    } catch (error) {
      console.error('Search failed:', error)
    }
  }

  const typeColors: Record<string, string> = {
    note: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    fact: 'bg-green-500/20 text-green-400 border-green-500/30',
    preference: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    task_context: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    code_snippet: 'bg-pink-500/20 text-pink-400 border-pink-500/30'
  }

  const filteredMemories = memories.filter(m => 
    m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (m.type || '').toLowerCase().includes(searchQuery.toLowerCase())
  )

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
          <h1 className="text-3xl font-bold gradient-text">Memory System</h1>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-xl hover:scale-105 transition-transform"
        >
          <svg className="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
          Add Memory
        </button>
      </div>

      {/* Search */}
      <div className="glass-bg-strong rounded-2xl border border-white/10 p-4 mb-6 animate-slide-up">
        <div className="relative max-w-xl">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && searchMemories()}
            placeholder="Search memories by content, tags, or type..."
            className="input-field pl-12"
          />
          <button
            onClick={searchMemories}
            className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 glass-bg rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors text-sm"
          >
            Search
          </button>
        </div>
      </div>

      {/* Memories List */}
      <div className="glass-bg-strong rounded-2xl border border-white/10 overflow-hidden animate-slide-up">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-400">Loading memories...</p>
          </div>
        ) : filteredMemories.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-16 h-16 mx-auto text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l4-4m-4 4v18m-4-4h-12a2 2 0 01-2-2V9a2 2 0 012-2h12m-4 0v18m-4-4l-4 4m4-4v18" />
            </svg>
            <h3 className="text-xl font-semibold mb-2">{searchQuery ? 'No memories found' : 'No memories yet'}</h3>
            <p className="text-gray-400 mb-6">{searchQuery ? 'Try a different search term' : 'Add your first memory to get started'}</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-6 py-3 rounded-xl"
            >
              Add Memory
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredMemories.map((memory, index) => (
              <div key={memory.id} className="p-4 hover:bg-white/5 transition-colors border-b divide-white/5 last:divide-none animate-slide-up" style={{ animationDelay: `${index * 30}ms` }}>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-3 mb-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${typeColors[memory.type] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
                        {memory.type || 'note'}
                      </span>
                    </div>
                    <p className="text-gray-200 mb-2">{memory.content}</p>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-400">
                      <span className="text-xs">Created: {memory.created_at ? new Date(memory.created_at).toLocaleDateString() : 'Unknown'}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteMemory(memory.id)}
                    className="p-2 glass-bg rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-600 hover:text-white transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Memory Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
          <div className="glass-bg-strong p-6 rounded-2xl border border-white/10 w-full max-w-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-inherit pb-4 border-b border-white/10">
              <h3 className="text-xl font-semibold">Add New Memory</h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-2 glass-bg rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Memory Content</label>
                <textarea
                  value={newMemory.content}
                  onChange={e => setNewMemory({...newMemory, content: e.target.value})}
                  placeholder="Enter the information you want to remember..."
                  className="input-field"
                  rows={5}
                  autoFocus
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Type</label>
                  <select
                    value={newMemory.type}
                    onChange={e => setNewMemory({...newMemory, type: e.target.value})}
                    className="input-field"
                  >
                    {memoryTypes.map(type => (
                      <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={newMemory.tags}
                    onChange={e => setNewMemory({...newMemory, tags: e.target.value})}
                    placeholder="tag1, tag2, tag3"
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 glass-bg rounded-xl hover:bg-gray-600 transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={addMemory}
                  disabled={creating || !newMemory.content.trim()}
                  className="flex-1 sayali-button bg-gradient-to-r from-primary-600 to-primary-500 text-white px-4 py-3 rounded-xl hover:scale-105 transition-transform"
                >
                  {creating ? 'Adding...' : 'Add Memory'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
