import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiSendPlaneFill,
  RiRobot2Line,
  RiSparklingLine,
  RiTimeLine,
  RiCpuLine,
  RiImageLine,
} from 'react-icons/ri'
import MessageBubble from './MessageBubble'
import { useChat } from '../context/ChatContext'

const STYLES = ['detailed', 'photorealistic', 'anime', 'sketch', 'cinematic', 'abstract']

const ACCENT = '#BFFF00'

/* ── Generation progress overlay ─────────────────────────────────────────── */
function GenerationProgress({ elapsed }) {
  const mins = Math.floor(elapsed / 60)
  const secs = elapsed % 60
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`

  // Rough phase labels based on elapsed time
  const phase =
    elapsed < 10  ? 'Loading model into memory…'  :
    elapsed < 30  ? 'Building optimised prompt…'   :
    elapsed < 60  ? 'Diffusion in progress…'       :
    elapsed < 120 ? 'Denoising image…'             :
                    'Finalising (almost there)…'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex gap-3"
    >
      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
        style={{ background: '#0d0d0d', border: `1px solid ${ACCENT}` }}
      >
        <RiRobot2Line size={14} style={{ color: ACCENT }} />
      </div>

      {/* Card */}
      <div
        className="rounded-2xl px-4 py-4 flex-1 max-w-sm"
        style={{
          background: '#0d0d0d',
          border: `1px solid #1e1e1e`,
          borderRadius: '18px 18px 18px 4px',
        }}
      >
        {/* Header row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <RiCpuLine size={13} style={{ color: ACCENT }} />
            <span className="text-xs font-medium" style={{ color: ACCENT }}>
              Generating Image
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <RiTimeLine size={12} style={{ color: '#555' }} />
            <span className="text-xs tabular-nums" style={{ color: '#888' }}>
              {timeStr}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div
          className="relative h-1 rounded-full overflow-hidden mb-3"
          style={{ background: '#1a1a1a' }}
        >
          <span className="progress-bar-indeterminate" />
        </div>

        {/* Phase label */}
        <div className="flex items-center gap-2">
          <RiImageLine size={12} style={{ color: '#444' }} />
          <span className="text-xs" style={{ color: '#666' }}>
            {phase}
          </span>
        </div>

        {/* Dots */}
        <div className="flex gap-1.5 mt-3">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="pulse-dot"
              style={{
                width: 5, height: 5, borderRadius: '50%',
                background: ACCENT,
                display: 'inline-block',
                animationDelay: `${i * 0.25}s`,
              }}
            />
          ))}
          <span className="text-xs ml-1" style={{ color: '#555' }}>
            {elapsed > 60
              ? 'First run takes longer — model downloading'
              : 'Please wait, do not close the tab'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

/* ── Welcome / empty state ─────────────────────────────────────────────────── */
function WelcomeScreen() {
  const { sendMessage } = useChat()
  const suggestions = [
    'A futuristic city at night, neon reflections on wet streets',
    'Abstract fluid art in black and yellow-green tones',
    'A serene forest at dawn, volumetric light rays',
    'Cyberpunk portrait, dramatic rim lighting',
  ]

  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-4 text-center"
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center glow-accent"
          style={{
            background: 'linear-gradient(135deg, #161616, #0d0d0d)',
            border: `1px solid ${ACCENT}33`,
          }}
        >
          <RiSparklingLine size={28} style={{ color: ACCENT }} />
        </div>
        <h1
          className="text-2xl font-bold text-gradient"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
        >
          AI Image RAG
        </h1>
        <p className="text-sm max-w-sm leading-relaxed" style={{ color: '#666' }}>
          Describe an image. I'll retrieve context from your uploaded knowledge
          base and generate a unique image using your data as inspiration.
        </p>

        {/* first-run warning */}
        <div
          className="rounded-xl px-4 py-3 text-xs max-w-sm text-left"
          style={{
            background: 'rgba(191,255,0,0.04)',
            border: `1px solid ${ACCENT}22`,
            color: '#888',
          }}
        >
          <span style={{ color: ACCENT }}>⚡ First run:</span> The AI model loads into
          memory (~1–5 min depending on hardware). Subsequent generations are much faster.
          A live timer shows progress.
        </div>
      </motion.div>

      {/* Suggestion chips */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 gap-3 w-full max-w-lg"
      >
        {suggestions.map((s) => (
          <button
            key={s}
            onClick={() => sendMessage(s)}
            className="text-left p-3 rounded-xl text-xs transition-all"
            style={{ background: '#0d0d0d', border: '1px solid #1e1e1e', color: '#888' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = ACCENT + '55'
              e.currentTarget.style.color = '#fff'
              e.currentTarget.style.background = '#111'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#1e1e1e'
              e.currentTarget.style.color = '#888'
              e.currentTarget.style.background = '#0d0d0d'
            }}
          >
            {s}
          </button>
        ))}
      </motion.div>
    </div>
  )
}

/* ── Main ChatWindow ────────────────────────────────────────────────────────── */
export default function ChatWindow() {
  const { activeSession, isGenerating, elapsed, sendMessage } = useChat()
  const [input, setInput]           = useState('')
  const [style, setStyle]           = useState('detailed')
  const [showStyleMenu, setStyleMenu] = useState(false)
  const bottomRef   = useRef(null)
  const textareaRef = useRef(null)

  const messages = activeSession?.messages || []

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isGenerating])

  const handleSend = () => {
    const text = input.trim()
    if (!text || isGenerating) return
    setInput('')
    sendMessage(text, style)
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  const mins = Math.floor(elapsed / 60)
  const secs = elapsed % 60
  const timeStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`

  return (
    <div className="flex flex-col h-full" style={{ background: '#000' }}>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div
        className="flex items-center justify-between px-6 h-14 border-b flex-shrink-0"
        style={{ borderColor: '#1a1a1a', background: '#000' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium" style={{ color: '#e0e0e0' }}>
            {activeSession?.title || 'AI Image RAG'}
          </span>
          {activeSession && (
            <span className="text-xs" style={{ color: '#3a3a3a' }}>
              · {messages.length} msgs
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Live timer during generation */}
          <AnimatePresence>
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
                style={{ background: `${ACCENT}11`, border: `1px solid ${ACCENT}33` }}
              >
                <RiTimeLine size={12} style={{ color: ACCENT }} />
                <span className="text-xs tabular-nums font-medium" style={{ color: ACCENT }}>
                  {timeStr}
                </span>
                <div className="flex gap-0.5">
                  {[0,1,2].map((i) => (
                    <span key={i} className="pulse-dot" style={{
                      width: 4, height: 4, borderRadius: '50%',
                      background: ACCENT, display: 'inline-block',
                      animationDelay: `${i * 0.2}s`,
                    }} />
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full pulse-dot"
              style={{ background: isGenerating ? ACCENT : '#3a3a3a', display: 'inline-block' }}
            />
            <span className="text-xs" style={{ color: '#555' }}>
              {isGenerating ? 'Generating…' : 'Ready'}
            </span>
          </div>
        </div>
      </div>

      {/* ── Messages ───────────────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {messages.length === 0 ? (
          <WelcomeScreen />
        ) : (
          <>
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                onRegenerate={
                  msg.role === 'assistant' && msg.promptUsed
                    ? () => sendMessage(msg.promptUsed, style)
                    : undefined
                }
              />
            ))}

            <AnimatePresence>
              {isGenerating && (
                <GenerationProgress elapsed={elapsed} />
              )}
            </AnimatePresence>
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Input area ─────────────────────────────────────────────────────── */}
      <div
        className="flex-shrink-0 px-6 py-4 border-t"
        style={{ borderColor: '#1a1a1a', background: '#000' }}
      >
        {/* Style picker */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs" style={{ color: '#444' }}>Style:</span>
          <div className="relative">
            <button
              onClick={() => setStyleMenu((v) => !v)}
              className="text-xs px-3 py-1 rounded-lg transition-colors"
              style={{ background: '#0d0d0d', border: '1px solid #2a2a2a', color: '#888' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = ACCENT + '55'; e.currentTarget.style.color = ACCENT }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#2a2a2a'; e.currentTarget.style.color = '#888' }}
            >
              {style} ▾
            </button>
            <AnimatePresence>
              {showStyleMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute bottom-8 left-0 z-50 rounded-xl overflow-hidden py-1"
                  style={{
                    background: '#0d0d0d',
                    border: '1px solid #2a2a2a',
                    minWidth: 150,
                    boxShadow: '0 12px 40px rgba(0,0,0,0.8)',
                  }}
                >
                  {STYLES.map((s) => (
                    <button
                      key={s}
                      className="w-full text-left px-4 py-2 text-xs transition-colors"
                      style={{ color: s === style ? ACCENT : '#777' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = '#1a1a1a'; e.currentTarget.style.color = ACCENT }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = s === style ? ACCENT : '#777' }}
                      onClick={() => { setStyle(s); setStyleMenu(false) }}
                    >
                      {s}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Textarea row */}
        <div
          className="flex items-end gap-3 rounded-2xl p-3 transition-all"
          style={{ background: '#0d0d0d', border: `1px solid ${isGenerating ? ACCENT + '33' : '#2a2a2a'}` }}
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'
            }}
            onKeyDown={handleKeyDown}
            placeholder={isGenerating ? 'Generating image, please wait…' : 'Describe an image… (Enter to send)'}
            disabled={isGenerating}
            className="flex-1 bg-transparent resize-none outline-none text-sm leading-relaxed"
            style={{ color: '#e0e0e0', minHeight: 24, maxHeight: 140, fontFamily: 'Inter, sans-serif' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isGenerating}
            className="btn-accent w-9 h-9 flex items-center justify-center flex-shrink-0"
            style={{
              background: input.trim() && !isGenerating
                ? `linear-gradient(135deg, ${ACCENT}, #8FBF00)`
                : '#1a1a1a',
              color:  input.trim() && !isGenerating ? '#000' : '#3a3a3a',
              borderRadius: 12,
            }}
          >
            <RiSendPlaneFill size={15} />
          </button>
        </div>

        <p className="text-xs mt-2 text-center" style={{ color: '#2a2a2a' }}>
          AI generates images using context retrieved from your uploaded knowledge base
        </p>
      </div>
    </div>
  )
}
