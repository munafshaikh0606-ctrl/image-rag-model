import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  RiRobot2Line, RiUserLine,
  RiFileCopyLine, RiCheckLine,
  RiDownload2Line, RiRefreshLine,
  RiThumbUpLine, RiThumbDownLine,
  RiErrorWarningLine,
} from 'react-icons/ri'
import toast from 'react-hot-toast'

const ACCENT = '#BFFF00'

function fmt(ts) {
  try { return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
  catch { return '' }
}

export default function MessageBubble({ msg, onRegenerate }) {
  const [copied, setCopied]   = useState(false)
  const [liked, setLiked]     = useState(null)
  const [imgLoaded, setLoaded] = useState(false)

  const isUser  = msg.role === 'user'
  const isError = msg.isError

  const copy = () => {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    toast.success('Copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  const download = () => {
    const a = document.createElement('a')
    a.href = msg.imagePath
    a.download = `rag_image_${Date.now()}.png`
    a.click()
    toast.success('Download started!')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} group`}
    >
      {/* Avatar */}
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1"
        style={{
          background: '#0d0d0d',
          border: `1px solid ${isUser ? '#2a2a2a' : ACCENT + '55'}`,
        }}
      >
        {isUser
          ? <RiUserLine  size={14} style={{ color: '#888' }} />
          : <RiRobot2Line size={14} style={{ color: ACCENT }} />
        }
      </div>

      {/* Bubble + image */}
      <div className={`flex-1 max-w-[80%] flex flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}>

        {/* Text bubble */}
        <div
          className="rounded-2xl px-4 py-3 text-sm leading-relaxed"
          style={{
            background: isUser
              ? '#111'
              : isError
              ? 'rgba(255,60,60,0.07)'
              : '#0d0d0d',
            border: `1px solid ${
              isUser ? '#2a2a2a'
              : isError ? 'rgba(255,60,60,0.25)'
              : '#1a1a1a'
            }`,
            color: isError ? '#ff7070' : '#d8d8d8',
            borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
            wordBreak: 'break-word',
          }}
        >
          {isError && (
            <div className="flex items-center gap-1.5 mb-1.5">
              <RiErrorWarningLine size={13} style={{ color: '#ff7070' }} />
              <span className="text-xs" style={{ color: '#ff7070' }}>Error</span>
            </div>
          )}
          <p>{msg.content}</p>
        </div>

        {/* Generated image */}
        {msg.imagePath && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="rounded-xl overflow-hidden"
            style={{ border: `1px solid #2a2a2a`, maxWidth: 440 }}
          >
            {!imgLoaded && (
              <div className="skeleton" style={{ width: 440, height: 300 }} />
            )}
            <img
              src={msg.imagePath}
              alt="Generated"
              className={`w-full object-cover img-reveal ${imgLoaded ? 'block' : 'hidden'}`}
              style={{ maxHeight: 440 }}
              onLoad={() => setLoaded(true)}
              onError={() => setLoaded(true)}
            />
            {/* Image footer */}
            <div
              className="px-3 py-2 flex items-center justify-between gap-2"
              style={{ background: '#0a0a0a', borderTop: '1px solid #1a1a1a' }}
            >
              <span className="text-xs truncate flex-1" style={{ color: '#555' }}>
                {msg.promptUsed ? `"${msg.promptUsed.slice(0, 55)}…"` : 'Generated image'}
              </span>
              <button
                onClick={download}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs flex-shrink-0 transition-all"
                style={{ color: ACCENT, border: `1px solid ${ACCENT}44`, background: `${ACCENT}0d` }}
                onMouseEnter={(e) => e.currentTarget.style.background = `${ACCENT}22`}
                onMouseLeave={(e) => e.currentTarget.style.background = `${ACCENT}0d`}
              >
                <RiDownload2Line size={12} />
                Save
              </button>
            </div>
          </motion.div>
        )}

        {/* Action bar (hover) */}
        <div
          className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <span className="text-xs mr-2" style={{ color: '#3a3a3a' }}>{fmt(msg.timestamp)}</span>

          <Btn onClick={copy} title="Copy">
            {copied
              ? <RiCheckLine size={12} style={{ color: '#4ade80' }} />
              : <RiFileCopyLine size={12} />
            }
          </Btn>

          {!isUser && <>
            {onRegenerate && (
              <Btn onClick={onRegenerate} title="Regenerate">
                <RiRefreshLine size={12} />
              </Btn>
            )}
            <Btn onClick={() => setLiked(true)} title="Like">
              <RiThumbUpLine size={12} style={{ color: liked === true ? '#4ade80' : undefined }} />
            </Btn>
            <Btn onClick={() => setLiked(false)} title="Dislike">
              <RiThumbDownLine size={12} style={{ color: liked === false ? '#ff6b6b' : undefined }} />
            </Btn>
          </>}
        </div>
      </div>
    </motion.div>
  )
}

function Btn({ onClick, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-md transition-colors"
      style={{ color: '#444' }}
      onMouseEnter={(e) => { e.currentTarget.style.background = '#111'; e.currentTarget.style.color = ACCENT }}
      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#444' }}
    >
      {children}
    </button>
  )
}
