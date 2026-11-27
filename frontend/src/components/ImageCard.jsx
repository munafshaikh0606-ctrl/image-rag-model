import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  RiDownload2Line,
  RiDeleteBin7Line,
  RiFileCopyLine,
  RiCheckLine,
} from 'react-icons/ri'
import toast from 'react-hot-toast'

function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

export default function ImageCard({ img, onDelete }) {
  const [loaded, setLoaded] = useState(false)
  const [copied, setCopied] = useState(false)

  const download = () => {
    const a = document.createElement('a')
    a.href = img.imagePath
    a.download = `rag_image_${Date.now()}.png`
    a.click()
    toast.success('Download started!')
  }

  const copyPrompt = () => {
    navigator.clipboard.writeText(img.prompt || '')
    setCopied(true)
    toast.success('Prompt copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      className="rounded-2xl overflow-hidden group"
      style={{
        background: '#111',
        border: '1px solid #2a2a2a',
        transition: 'border-color 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#BFFF00'
        e.currentTarget.style.boxShadow = '0 0 20px rgba(192,192,192,0.08)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#2a2a2a'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '1 / 1' }}>
        {!loaded && <div className="skeleton absolute inset-0" />}
        <img
          src={img.imagePath}
          alt={img.prompt}
          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
        />
        {/* Overlay on hover */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3"
          style={{ background: 'rgba(0,0,0,0.7)' }}
        >
          <ActionBtn onClick={download} title="Download">
            <RiDownload2Line size={16} />
          </ActionBtn>
          <ActionBtn onClick={copyPrompt} title="Copy prompt">
            {copied ? <RiCheckLine size={16} style={{ color: '#4ade80' }} /> : <RiFileCopyLine size={16} />}
          </ActionBtn>
          {onDelete && (
            <ActionBtn onClick={onDelete} title="Delete" danger>
              <RiDeleteBin7Line size={16} />
            </ActionBtn>
          )}
        </div>
      </div>

      {/* Meta */}
      <div className="px-3 py-3">
        <p className="text-xs line-clamp-2 leading-relaxed mb-2" style={{ color: '#888' }}>
          {img.prompt || 'No prompt recorded'}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: '#444' }}>
            {formatDate(img.timestamp)}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: '#1a1a1a', color: '#666', border: '1px solid #2a2a2a' }}
          >
            {img.style || 'detailed'}
          </span>
        </div>
      </div>
    </motion.div>
  )
}

function ActionBtn({ onClick, title, children, danger }) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
      title={title}
      className="w-9 h-9 rounded-xl flex items-center justify-center transition-all"
      style={{
        background: 'rgba(255,255,255,0.08)',
        color: danger ? '#ff6b6b' : '#BFFF00',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = danger
          ? 'rgba(255,100,100,0.2)'
          : 'rgba(255,255,255,0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
      }}
    >
      {children}
    </button>
  )
}
