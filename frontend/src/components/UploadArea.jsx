import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RiUpload2Line, RiFileLine, RiCheckLine, RiCloseLine, RiLoader4Line } from 'react-icons/ri'
import { uploadAPI } from '../services/api'
import toast from 'react-hot-toast'

const ACCEPT = '.pdf,.docx,.txt,.csv,.png,.jpg,.jpeg'
const ACCEPT_TYPES = ['application/pdf', 'text/plain', 'text/csv', 'image/png', 'image/jpeg']

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function UploadArea({ onUploaded }) {
  const [dragging, setDragging] = useState(false)
  const [files, setFiles] = useState([]) // { file, status, progress, id }
  const inputRef = useRef(null)

  const addFiles = useCallback((rawFiles) => {
    const newEntries = Array.from(rawFiles).map((f) => ({
      id: `${f.name}_${Date.now()}`,
      file: f,
      status: 'pending', // pending | uploading | done | error
      progress: 0,
    }))
    setFiles((prev) => [...prev, ...newEntries])
  }, [])

  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    addFiles(e.dataTransfer.files)
  }

  const uploadFile = async (entry) => {
    setFiles((prev) =>
      prev.map((f) => (f.id === entry.id ? { ...f, status: 'uploading' } : f)),
    )
    try {
      await uploadAPI.uploadFile(entry.file, (progress) => {
        setFiles((prev) =>
          prev.map((f) => (f.id === entry.id ? { ...f, progress } : f)),
        )
      })
      setFiles((prev) =>
        prev.map((f) => (f.id === entry.id ? { ...f, status: 'done', progress: 100 } : f)),
      )
      toast.success(`${entry.file.name} uploaded!`)
      onUploaded?.()
    } catch (err) {
      setFiles((prev) =>
        prev.map((f) => (f.id === entry.id ? { ...f, status: 'error' } : f)),
      )
      toast.error(`Failed to upload ${entry.file.name}`)
    }
  }

  const uploadAll = () => {
    files.filter((f) => f.status === 'pending').forEach(uploadFile)
  }

  const removeFile = (id) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  return (
    <div className="space-y-4">
      {/* Drop Zone */}
      <motion.div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        animate={{ borderColor: dragging ? '#BFFF00' : '#2a2a2a' }}
        className="relative rounded-2xl cursor-pointer transition-all flex flex-col items-center justify-center gap-4 py-12 px-6 text-center"
        style={{
          background: dragging ? 'rgba(192,192,192,0.04)' : '#0d0d0d',
          border: `2px dashed ${dragging ? '#BFFF00' : '#2a2a2a'}`,
        }}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
        <motion.div
          animate={{ scale: dragging ? 1.1 : 1 }}
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: '#111', border: '1px solid #2a2a2a' }}
        >
          <RiUpload2Line size={24} style={{ color: '#BFFF00' }} />
        </motion.div>
        <div>
          <p className="font-medium text-sm" style={{ color: '#e0e0e0' }}>
            {dragging ? 'Drop files here' : 'Drag & drop files, or click to browse'}
          </p>
          <p className="text-xs mt-1" style={{ color: '#555' }}>
            Supports PDF, DOCX, TXT, CSV, PNG, JPG
          </p>
        </div>
      </motion.div>

      {/* File List */}
      <AnimatePresence>
        {files.map((entry) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex items-center gap-3 rounded-xl px-4 py-3"
            style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: '#1a1a1a' }}
            >
              <RiFileLine size={16} style={{ color: '#BFFF00' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm truncate" style={{ color: '#e0e0e0' }}>
                {entry.file.name}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs" style={{ color: '#555' }}>
                  {formatSize(entry.file.size)}
                </span>
                {entry.status === 'uploading' && (
                  <div
                    className="flex-1 h-1 rounded-full overflow-hidden"
                    style={{ background: '#1a1a1a' }}
                  >
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: '#BFFF00' }}
                      animate={{ width: `${entry.progress}%` }}
                      transition={{ duration: 0.2 }}
                    />
                  </div>
                )}
                {entry.status === 'done' && (
                  <span className="text-xs" style={{ color: '#4ade80' }}>
                    ✓ Uploaded
                  </span>
                )}
                {entry.status === 'error' && (
                  <span className="text-xs" style={{ color: '#ff6b6b' }}>
                    ✗ Failed
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {entry.status === 'uploading' && (
                <RiLoader4Line
                  size={16}
                  style={{ color: '#BFFF00', animation: 'spin 1s linear infinite' }}
                />
              )}
              {entry.status === 'done' && <RiCheckLine size={16} style={{ color: '#4ade80' }} />}
              <button
                onClick={() => removeFile(entry.id)}
                className="p-1 rounded-lg transition-colors"
                style={{ color: '#555' }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#ff6b6b')}
                onMouseLeave={(e) => (e.currentTarget.style.color = '#555')}
              >
                <RiCloseLine size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Upload button */}
      {files.some((f) => f.status === 'pending') && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={uploadAll}
          className="w-full py-3 rounded-xl font-medium text-sm transition-all"
          style={{
            background: 'linear-gradient(135deg, #BFFF00, #888)',
            color: '#000',
          }}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
        >
          Upload {files.filter((f) => f.status === 'pending').length} file(s)
        </motion.button>
      )}

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  )
}
