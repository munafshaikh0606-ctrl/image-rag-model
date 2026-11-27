import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  RiMessage3Line,
  RiImageLine,
  RiDatabase2Line,
  RiUpload2Line,
  RiSparklingLine,
  RiArrowRightLine,
} from 'react-icons/ri'
import { useChat } from '../context/ChatContext'

export default function Dashboard() {
  const navigate = useNavigate()
  const { sessions, imageHistory, newSession } = useChat()

  const totalImages = imageHistory.length
  const totalChats = sessions.length
  const totalMessages = sessions.reduce((acc, s) => acc + (s.messages?.length || 0), 0)

  const stats = [
    { label: 'Conversations', value: totalChats, icon: RiMessage3Line },
    { label: 'Images Generated', value: totalImages, icon: RiImageLine },
    { label: 'Messages', value: totalMessages, icon: RiDatabase2Line },
  ]

  const quickActions = [
    {
      label: 'New Chat',
      desc: 'Start a new image generation conversation',
      icon: RiMessage3Line,
      action: () => { newSession(); navigate('/chat') },
      accent: '#BFFF00',
    },
    {
      label: 'Image Gallery',
      desc: 'Browse all your generated images',
      icon: RiImageLine,
      action: () => navigate('/images'),
      accent: '#888',
    },
    {
      label: 'Upload Files',
      desc: 'Add documents to your knowledge base',
      icon: RiUpload2Line,
      action: () => navigate('/upload'),
      accent: '#666',
    },
    {
      label: 'Knowledge Base',
      desc: 'Manage your indexed documents',
      icon: RiDatabase2Line,
      action: () => navigate('/knowledge'),
      accent: '#555',
    },
  ]

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#000' }}>
      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 glow-silver"
            style={{ background: 'linear-gradient(135deg, #1a1a1a, #111)', border: '1px solid #2a2a2a' }}
          >
            <RiSparklingLine size={28} style={{ color: '#BFFF00' }} />
          </div>
          <h1
            className="text-3xl font-bold text-gradient mb-2"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          >
            AI Image RAG
          </h1>
          <p className="text-sm" style={{ color: '#555' }}>
            Retrieval-Augmented Image Generation · Powered by your data
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {stats.map(({ label, value, icon: Icon }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl p-5"
              style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs" style={{ color: '#555' }}>
                  {label}
                </span>
                <Icon size={16} style={{ color: '#2a2a2a' }} />
              </div>
              <p
                className="text-2xl font-bold"
                style={{ color: '#BFFF00', fontFamily: 'Space Grotesk' }}
              >
                {value}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <h2 className="text-xs uppercase tracking-widest mb-4" style={{ color: '#444' }}>
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 gap-4 mb-10">
          {quickActions.map(({ label, desc, icon: Icon, action, accent }, i) => (
            <motion.button
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
              onClick={action}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="text-left rounded-2xl p-5 transition-all group"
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
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: '#1a1a1a', border: `1px solid ${accent}33` }}
                >
                  <Icon size={16} style={{ color: accent }} />
                </div>
                <RiArrowRightLine
                  size={14}
                  style={{ color: '#333', transition: 'color 0.2s' }}
                  className="group-hover:text-silver"
                />
              </div>
              <p className="font-semibold text-sm mb-1" style={{ color: '#e0e0e0' }}>
                {label}
              </p>
              <p className="text-xs" style={{ color: '#555' }}>
                {desc}
              </p>
            </motion.button>
          ))}
        </div>

        {/* Recent chats */}
        {sessions.length > 0 && (
          <div>
            <h2 className="text-xs uppercase tracking-widest mb-4" style={{ color: '#444' }}>
              Recent Conversations
            </h2>
            <div className="space-y-2">
              {sessions.slice(0, 4).map((s) => {
                const imgCount = s.messages?.filter((m) => m.imagePath).length || 0
                return (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={() => navigate('/chat')}
                    className="w-full text-left flex items-center gap-4 px-4 py-3 rounded-xl transition-all"
                    style={{ background: '#0d0d0d', border: '1px solid #111' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#2a2a2a'
                      e.currentTarget.style.background = '#111'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#111'
                      e.currentTarget.style.background = '#0d0d0d'
                    }}
                  >
                    <RiMessage3Line size={14} style={{ color: '#444', flexShrink: 0 }} />
                    <span className="flex-1 text-sm truncate" style={{ color: '#888' }}>
                      {s.title || 'Untitled Chat'}
                    </span>
                    {imgCount > 0 && (
                      <span className="text-xs" style={{ color: '#444' }}>
                        {imgCount} img
                      </span>
                    )}
                  </motion.button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
