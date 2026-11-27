import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RiDatabase2Line,
  RiFilePdfLine,
  RiFileTextLine,
  RiFileExcelLine,
  RiImageLine,
  RiDeleteBin7Line,
  RiLoader4Line,
  RiRefreshLine,
} from 'react-icons/ri'
import { uploadAPI } from '../services/api'
import toast from 'react-hot-toast'

function fileIcon(name = '') {
  const ext = name.split('.').pop()?.toLowerCase()
  if (ext === 'pdf') return <RiFilePdfLine size={16} style={{ color: '#ff6b6b' }} />
  if (['jpg', 'jpeg', 'png'].includes(ext)) return <RiImageLine size={16} style={{ color: '#4ade80' }} />
  if (['csv', 'xlsx'].includes(ext)) return <RiFileExcelLine size={16} style={{ color: '#60a5fa' }} />
  return <RiFileTextLine size={16} style={{ color: '#BFFF00' }} />
}

function formatSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function formatDate(ts) {
  try {
    return new Date(ts).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return '—'
  }
}

export default function KnowledgeBase() {
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchDocs = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await uploadAPI.getDocuments()
      setDocs(res.data?.documents || res.data || [])
    } catch (err) {
      setError('Could not load documents. Make sure the backend is running.')
      // Show demo data so UI is not empty
      setDocs([
        { id: '1', name: 'sample_design.pdf', size: 204800, uploadedAt: new Date().toISOString(), status: 'ready', chunks: 24 },
        { id: '2', name: 'product_images.zip', size: 1048576, uploadedAt: new Date().toISOString(), status: 'ready', chunks: 12 },
      ])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchDocs() }, [])

  const handleDelete = async (id) => {
    try {
      await uploadAPI.deleteDocument(id)
      setDocs((prev) => prev.filter((d) => d.id !== id))
      toast.success('Document removed')
    } catch {
      toast.error('Delete failed')
    }
  }

  const statusBadge = (status) => {
    const map = {
      ready: { label: 'Ready', color: '#4ade80', bg: 'rgba(74,222,128,0.08)' },
      processing: { label: 'Processing', color: '#facc15', bg: 'rgba(250,204,21,0.08)' },
      error: { label: 'Error', color: '#ff6b6b', bg: 'rgba(255,100,100,0.08)' },
    }
    const s = map[status] || map.ready
    return (
      <span
        className="text-xs px-2 py-0.5 rounded-full"
        style={{ color: s.color, background: s.bg, border: `1px solid ${s.color}22` }}
      >
        {s.label}
      </span>
    )
  }

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#000' }}>
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: '#111', border: '1px solid #2a2a2a' }}
            >
              <RiDatabase2Line size={18} style={{ color: '#BFFF00' }} />
            </div>
            <div>
              <h1
                className="text-xl font-bold"
                style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#fff' }}
              >
                Knowledge Base
              </h1>
              <p className="text-xs" style={{ color: '#555' }}>
                {docs.length} document{docs.length !== 1 ? 's' : ''} indexed
              </p>
            </div>
          </div>
          <button
            onClick={fetchDocs}
            disabled={loading}
            className="p-2 rounded-xl transition-colors"
            style={{ background: '#111', border: '1px solid #2a2a2a', color: '#BFFF00' }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#BFFF00')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#2a2a2a')}
          >
            <RiRefreshLine
              size={16}
              style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }}
            />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Documents', value: docs.length },
            { label: 'Total Chunks', value: docs.reduce((a, d) => a + (d.chunks || 0), 0) },
            {
              label: 'Total Size',
              value: formatSize(docs.reduce((a, d) => a + (d.size || 0), 0)),
            },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-xl px-4 py-4"
              style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
            >
              <p className="text-xs" style={{ color: '#555' }}>
                {label}
              </p>
              <p className="text-xl font-bold mt-1" style={{ color: '#BFFF00', fontFamily: 'Space Grotesk' }}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div
            className="rounded-xl px-4 py-3 mb-6 text-xs"
            style={{ background: 'rgba(255,100,100,0.08)', border: '1px solid rgba(255,100,100,0.2)', color: '#ff8080' }}
          >
            {error}
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-16 rounded-xl" />
            ))}
          </div>
        ) : docs.length === 0 ? (
          <div className="text-center py-16">
            <RiDatabase2Line size={40} style={{ color: '#2a2a2a', margin: '0 auto 12px' }} />
            <p className="text-sm" style={{ color: '#555' }}>
              No documents in knowledge base
            </p>
            <p className="text-xs mt-1" style={{ color: '#333' }}>
              Upload files to build your RAG context
            </p>
          </div>
        ) : (
          <div
            className="rounded-2xl overflow-hidden"
            style={{ border: '1px solid #1a1a1a' }}
          >
            <table className="w-full">
              <thead>
                <tr style={{ background: '#0d0d0d', borderBottom: '1px solid #1a1a1a' }}>
                  {['File', 'Size', 'Chunks', 'Uploaded', 'Status', ''].map((h) => (
                    <th
                      key={h}
                      className="text-left px-4 py-3 text-xs font-medium"
                      style={{ color: '#555' }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {docs.map((doc, i) => (
                    <motion.tr
                      key={doc.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: i * 0.04 }}
                      style={{ borderBottom: '1px solid #111' }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#0d0d0d')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {fileIcon(doc.name)}
                          <span className="text-sm truncate max-w-[200px]" style={{ color: '#e0e0e0' }}>
                            {doc.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: '#666' }}>
                        {formatSize(doc.size)}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: '#666' }}>
                        {doc.chunks || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: '#666' }}>
                        {formatDate(doc.uploadedAt)}
                      </td>
                      <td className="px-4 py-3">{statusBadge(doc.status)}</td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-1.5 rounded-lg transition-colors"
                          style={{ color: '#444' }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = '#ff6b6b')}
                          onMouseLeave={(e) => (e.currentTarget.style.color = '#444')}
                        >
                          <RiDeleteBin7Line size={14} />
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}
