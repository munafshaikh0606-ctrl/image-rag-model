import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiRobot2Line,
  RiAddCircleLine,
  RiHistoryLine,
  RiImageLine,
  RiDatabase2Line,
  RiUpload2Line,
  RiSettings3Line,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiUserLine,
  RiLogoutBoxLine,
  RiSparklingLine,
} from 'react-icons/ri'
import { useChat } from '../context/ChatContext'

const ACCENT = '#BFFF00'

const NAV = [
  { label: 'New Chat', icon: RiAddCircleLine, to: '/chat', action: 'new' },
  { label: 'Chat History', icon: RiHistoryLine, to: '/history' },
  { label: 'Image Gallery', icon: RiImageLine, to: '/images' },
  { label: 'Knowledge Base', icon: RiDatabase2Line, to: '/knowledge' },
  { label: 'Upload Files', icon: RiUpload2Line, to: '/upload' },
  { label: 'Settings', icon: RiSettings3Line, to: '/settings' },
]

export default function Sidebar({ open, onToggle }) {
  const { newSession, sessions } = useChat()
  const navigate = useNavigate()
  const [hovered, setHovered] = useState(null)

  const handleNew = () => {
    newSession()
    navigate('/chat')
  }

  return (
    <motion.aside
      animate={{ width: open ? 240 : 64 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col h-full border-r overflow-hidden flex-shrink-0 z-20"
      style={{
        background: '#0B0B0B',
        borderColor: '#2A2A2A',
        minWidth: open ? 240 : 64,
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-16 border-b" style={{ borderColor: '#2A2A2A' }}>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex items-center gap-2"
            >
              <RiSparklingLine className="text-silver text-xl flex-shrink-0" style={{ color: ACCENT }} />
              <span
                className="font-bold text-sm tracking-wider whitespace-nowrap"
                style={{
                  fontFamily: 'Space Grotesk, sans-serif',
                  background: `linear-gradient(135deg, #fff 0%, ${ACCENT} 100%)`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                AI IMAGE RAG
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {!open && (
          <div className="w-full flex justify-center">
            <RiRobot2Line style={{ color: '#BFFF00', fontSize: 20 }} />
          </div>
        )}

        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg transition-colors flex-shrink-0"
          style={{ color: '#888' }}
          onMouseEnter={(e) => (e.currentTarget.style.color = ACCENT)}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#888')}
        >
          {open ? <RiMenuFoldLine size={18} /> : <RiMenuUnfoldLine size={18} />}
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {NAV.map(({ label, icon: Icon, to, action }) => (
          <NavItem
            key={label}
            label={label}
            icon={Icon}
            to={to}
            open={open}
            hovered={hovered === label}
            onHover={() => setHovered(label)}
            onLeave={() => setHovered(null)}
            onClick={action === 'new' ? handleNew : undefined}
          />
        ))}

        {/* Recent sessions */}
        {open && sessions.length > 0 && (
          <div className="mt-4">
            <p className="px-3 text-xs uppercase tracking-widest mb-2" style={{ color: '#555' }}>
              Recent
            </p>
            {sessions.slice(0, 6).map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  navigate('/chat')
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-xs truncate transition-colors"
                style={{ color: '#888' }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#1a1a1a'
                  e.currentTarget.style.color = '#BFFF00'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#888'
                }}
              >
                {s.title || 'Untitled Chat'}
              </button>
            ))}
          </div>
        )}
      </nav>

      {/* Bottom */}
      <div className="border-t px-2 py-3 space-y-1" style={{ borderColor: '#2A2A2A' }}>
        <NavItem
          label="Profile"
          icon={RiUserLine}
          to="/settings"
          open={open}
          hovered={hovered === 'Profile'}
          onHover={() => setHovered('Profile')}
          onLeave={() => setHovered(null)}
        />
        <button
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm"
          style={{ color: '#888' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = '#ff6b6b'
            e.currentTarget.style.background = 'rgba(255,100,100,0.08)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = '#888'
            e.currentTarget.style.background = 'transparent'
          }}
        >
          <RiLogoutBoxLine size={18} className="flex-shrink-0" />
          <AnimatePresence>
            {open && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm"
              >
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  )
}

function NavItem({ label, icon: Icon, to, open, hovered, onHover, onLeave, onClick }) {
  const baseStyle = {
    color: hovered ? '#ffffff' : '#888888',
    background: hovered ? '#1a1a1a' : 'transparent',
  }

  const inner = (
    <div className="flex items-center gap-3">
      <Icon size={18} className="flex-shrink-0" />
      <AnimatePresence>
        {open && (
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-sm whitespace-nowrap"
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )

  if (onClick) {
    return (
      <button
        className="w-full px-3 py-2.5 rounded-lg transition-all text-left"
        style={baseStyle}
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        onClick={onClick}
      >
        {inner}
      </button>
    )
  }

  return (
    <NavLink
      to={to}
      className="block px-3 py-2.5 rounded-lg transition-all"
      style={({ isActive }) => ({
        color: isActive ? '#ffffff' : hovered ? '#ffffff' : '#888888',
        background: isActive
          ? 'linear-gradient(135deg, #1a1a1a, #222)'
          : hovered
          ? '#1a1a1a'
          : 'transparent',
        borderLeft: isActive ? `2px solid ${ACCENT}` : '2px solid transparent',
      })}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
    >
      {inner}
    </NavLink>
  )
}
