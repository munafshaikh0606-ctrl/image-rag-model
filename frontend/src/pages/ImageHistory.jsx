import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  RiImageLine,
  RiSearchLine,
  RiDeleteBin7Line,
  RiDownload2Line,
} from 'react-icons/ri'
import ImageCard from '../components/ImageCard'
import { useChat } from '../context/ChatContext'
import toast from 'react-hot-toast'

export default function ImageHistory() {
  const { imageHistory, deleteImage, clearImageHistory } = useChat()
  const [search, setSearch] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const filtered = imageHistory.filter(
    (img) =>
      img.prompt?.toLowerCase().includes(search.toLowerCase()) ||
      img.style?.toLowerCase().includes(search.toLowerCase()),
  )

  const downloadAll = () => {
    filtered.forEach((img, i) => {
      setTimeout(() => {
        const a = document.createElement('a')
        a.href = img.imagePath
        a.download = `rag_image_${i + 1}.png`
        a.click()
      }, i * 300)
    })
    toast.success(`Downloading ${filtered.length} images…`)
  }

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#000' }}>
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: '#111', border: '1px solid #2a2a2a' }}
            >
              <RiImageLine size={18} style={{ color: '#BFFF00' }} />
            </div>
            <div>
              <h1
                className="text-xl font-bold"
                style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#fff' }}
              >
                Image Gallery
              </h1>
              <p className="text-xs" style={{ color: '#555' }}>
                {imageHistory.length} generated image{imageHistory.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {filtered.length > 0 && (
              <button
                onClick={downloadAll}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-all"
                style={{ background: '#111', border: '1px solid #2a2a2a', color: '#BFFF00' }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#BFFF00')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#2a2a2a')}
              >
                <RiDownload2Line size={14} />
                Download All
              </button>
            )}
            {imageHistory.length > 0 && (
              <button
                onClick={() => {
                  if (confirmClear) {
                    clearImageHistory()
                    setConfirmClear(false)
                    toast.success('Gallery cleared')
                  } else {
                    setConfirmClear(true)
                    setTimeout(() => setConfirmClear(false), 3000)
                  }
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs transition-all"
                style={{
                  background: confirmClear ? 'rgba(255,100,100,0.1)' : '#111',
                  border: `1px solid ${confirmClear ? '#ff6b6b' : '#2a2a2a'}`,
                  color: confirmClear ? '#ff6b6b' : '#888',
                }}
              >
                <RiDeleteBin7Line size={14} />
                {confirmClear ? 'Confirm Clear' : 'Clear All'}
              </button>
            )}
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
            placeholder="Search by prompt or style…"
            className="flex-1 bg-transparent outline-none text-sm"
            style={{ color: '#e0e0e0', fontFamily: 'Inter, sans-serif' }}
          />
        </div>

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <RiImageLine size={48} style={{ color: '#2a2a2a', margin: '0 auto 16px' }} />
            <p className="text-sm" style={{ color: '#555' }}>
              {search ? 'No images match your search' : 'No images generated yet'}
            </p>
            <p className="text-xs mt-2" style={{ color: '#333' }}>
              Go to the chat and generate your first image
            </p>
          </div>
        ) : (
          <motion.div
            className="grid gap-4"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}
          >
            {filtered.map((img, i) => (
              <motion.div
                key={img.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <ImageCard
                  img={img}
                  onDelete={() => {
                    deleteImage(img.id)
                    toast.success('Image removed')
                  }}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}
