import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RiDownload2Line, RiFileCopyLine, RiCheckLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

export default function ImagePanel({ images }) {
  const [selected, setSelected] = useState(0)
  const [copied, setCopied] = useState(false)
  const [loaded, setLoaded] = useState(false)

  const current = images[selected]

  if (!current) return null

  const download = () => {
    const a = document.createElement('a')
    a.href = current.imagePath
    a.download = `rag_image_${Date.now()}.png`
    a.click()
    toast.success('Downloaded!')
  }

  const copyPrompt = () => {
    navigator.clipboard.writeText(current.promptUsed || current.content || '')
    setCopied(true)
    toast.success('Prompt copied!')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex flex-col h-full">
      <div
        className="px-4 py-3 border-b text-xs font-medium tracking-wider uppercase"
        style={{ borderColor: '#1a1a1a', color: '#555' }}
      >
        Generated Images
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Main image */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="rounded-xl overflow-hidden"
            style={{ border: '1px solid #2a2a2a' }}
          >
            {!loaded && <div className="skeleton w-full" style={{ height: 220 }} />}
            <img
              src={current.imagePath}
              alt="Generated"
              className={`w-full object-cover ${loaded ? 'block' : 'hidden'}`}
              style={{ maxHeight: 300 }}
              onLoad={() => setLoaded(true)}
            />
          </motion.div>
        </AnimatePresence>

        {/* Prompt */}
        <div
          className="rounded-xl px-3 py-3"
          style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
        >
          <p className="text-xs mb-1" style={{ color: '#555' }}>
            Prompt used
          </p>
          <p className="text-xs leading-relaxed" style={{ color: '#888' }}>
            {current.promptUsed || '—'}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={download}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-medium transition-all"
            style={{
              background: 'linear-gradient(135deg, #BFFF00, #888)',
              color: '#000',
            }}
            whileHover={{ scale: 1.02 }}
          >
            <RiDownload2Line size={14} />
            Download
          </button>
          <button
            onClick={copyPrompt}
            className="flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl text-xs transition-all"
            style={{ background: '#111', border: '1px solid #2a2a2a', color: '#BFFF00' }}
          >
            {copied ? <RiCheckLine size={14} /> : <RiFileCopyLine size={14} />}
          </button>
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="flex gap-2 mt-2">
            {images.map((img, i) => (
              <button
                key={img.id}
                onClick={() => { setSelected(i); setLoaded(false) }}
                className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0 transition-all"
                style={{
                  border: `1px solid ${i === selected ? '#BFFF00' : '#2a2a2a'}`,
                  opacity: i === selected ? 1 : 0.5,
                }}
              >
                <img src={img.imagePath} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
