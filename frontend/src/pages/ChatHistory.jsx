import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiSearchLine,
  RiDeleteBin7Line,
  RiEdit2Line,
  RiCheckLine,
  RiCloseLine,
  RiHistoryLine,
  RiMessage3Line,
} from 'react-icons/ri'
import { useChat } from '../context/ChatContext'
import toast from 'react-hot-toast'

function formatDate(ts) {
  try {
    const d = new Date(ts)
    const now = new Date()
    const diff = now - d
    if (diff < 60000) return 'Just now'
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  } catch {
    return ''
  }
}

export default function ChatHistory() {
  const { sessions, switchSession, deleteSession, renameSession } = useChat()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editTitle, setEditTitle] = useState('')

  const filtered = sessions.filter((s) =>
    s.title?.toLowerCase().includes(search.toLowerCase()) ||
    s.messages?.some((m) => m.content?.toLowerCase().includes(search.toLowerCase())),
  )

  const handleOpen = (id) => {
    switchSession(id)
    navigate('/chat')
  }

  const handleDelete = (e, id) => {
    e.stopPropagation()
    deleteSession(id)
    toast.success('Chat deleted')
  }

  const startEdit = (e, s) => {
    e.stopPropagation()
    setEditingId(s.id)
    setEditTitle(s.title || '')
  }

  const commitEdit = (e, id) => {
    e.stopPropagation()
    renameSession(id, editTitle.trim() || 'Untitled')
    setEditingId(null)
  }

  const cancelEdit = (e) => {
    e.stopPropagation()
    setEditingId(null)
  }

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#000' }}>
      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: '#111', border: '1px solid #2a2a2a' }}
          >
            <RiHistoryLine size={18} style={{ color: '#BFFF00' }} />
          </div>
          <div>
            <h1 className="text-xl font-bold" style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#fff' }}>
              Chat History
            </h1>
            <p className="text-xs" style={{ color: '#555' }}>
              {sessions.length} conversation{sessions.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* Search */}
        <div
          className="flex items-center gap-3 rounded-xl px-4 py-3 mb-6"
          style={{ background: '#0d0d0d', border: '1px solid #2a2a2a' }}
        >
          <RiSearchLine size={16} style={{ color: '#555' }} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations…"
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: '#e0e0e0', fontFamily: 'Inter, sans-serif' }}
          />
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <RiMessage3Line size={40} style={{ color: '#2a2a2a', margin: '0 auto 12px' }} />
            <p style={{ color: '#555' }} className="text-sm">
              {search ? 'No chats match your search' : 'No chat history yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {filtered.map((s, idx) => {
                const lastMsg = s.messages?.[s.messages.length - 1]
                const imageCount = s.messages?.filter((m) => m.imagePath).length || 0

                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ delay: idx * 0.03 }}
                    onClick={() => handleOpen(s.id)}
                    className="flex items-center gap-4 px-4 py-4 rounded-xl cursor-pointer transition-all group"
                    style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#2a2a2a'
                      e.currentTarget.style.background = '#111'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#1a1a1a'
                      e.currentTarget.style.background = '#0d0d0d'
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                    >
                      <RiMessage3Line size={16} style={{ color: '#BFFF00' }} />
                    </div>

                    <div className="flex-1 min-w-0">
                      {editingId === s.id ? (
                        <input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEdit(e, s.id)
                            if (e.key === 'Escape') cancelEdit(e)
                          }}
                          className="bg-transparent outline-none border-b text-sm w-full"
                          style={{ color: '#fff', borderColor: '#BFFF00' }}
                          autoFocus
                        />
                      ) : (
                        <p className="text-sm font-medium truncate" style={{ color: '#e0e0e0' }}>
                          {s.title || 'Untitled Chat'}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-0.5">
                        <p className="text-xs truncate flex-1" style={{ color: '#555' }}>
                          {lastMsg?.content?.slice(0, 60) || 'No messages yet'}
                        </p>
                        {imageCount > 0 && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full flex-shrink-0"
                            style={{ background: '#1a1a1a', color: '#888', border: '1px solid #2a2a2a' }}
                          >
                            {imageCount} img
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex-shrink-0 text-right">
                      <p className="text-xs" style={{ color: '#444' }}>
                        {formatDate(s.createdAt)}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: '#333' }}>
                        {s.messages?.length || 0} msgs
                      </p>
                    </div>

                    {/* Actions */}
                    <div
                      className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {editingId === s.id ? (
                        <>
                          <IconBtn onClick={(e) => commitEdit(e, s.id)} color="#4ade80">
                            <RiCheckLine size={14} />
                          </IconBtn>
                          <IconBtn onClick={cancelEdit} color="#ff6b6b">
                            <RiCloseLine size={14} />
                          </IconBtn>
                        </>
                      ) : (
                        <>
                          <IconBtn onClick={(e) => startEdit(e, s)}>
                            <RiEdit2Line size={14} />
                          </IconBtn>
                          <IconBtn onClick={(e) => handleDelete(e, s.id)} color="#ff6b6b">
                            <RiDeleteBin7Line size={14} />
                          </IconBtn>
                        </>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}

function IconBtn({ onClick, children, color = '#888' }) {
  return (
    <button
      onClick={onClick}
      className="p-1.5 rounded-lg transition-colors"
      style={{ color }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#1a1a1a')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
    >
      {children}
    </button>
  )
}
