import { motion } from 'framer-motion'
import { RiUpload2Line } from 'react-icons/ri'
import UploadArea from '../components/UploadArea'
import { useNavigate } from 'react-router-dom'

export default function Upload() {
  const navigate = useNavigate()

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#000' }}>
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: '#111', border: '1px solid #2a2a2a' }}
          >
            <RiUpload2Line size={18} style={{ color: '#BFFF00' }} />
          </div>
          <div>
            <h1
              className="text-xl font-bold"
              style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#fff' }}
            >
              Upload Files
            </h1>
            <p className="text-xs" style={{ color: '#555' }}>
              Add documents and images to your RAG knowledge base
            </p>
          </div>
        </div>

        {/* Info cards */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[
            { title: 'Text Extraction', desc: 'Automatic extraction from PDF, DOCX, TXT, CSV' },
            { title: 'Embedding Generation', desc: 'Sentence-transformer embeddings created automatically' },
            { title: 'Vector Storage', desc: 'Stored in ChromaDB for fast similarity search' },
            { title: 'RAG Retrieval', desc: 'Top-k context retrieved for each image generation' },
          ].map(({ title, desc }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl p-4"
              style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
            >
              <p className="text-xs font-semibold mb-1" style={{ color: '#BFFF00' }}>
                {title}
              </p>
              <p className="text-xs" style={{ color: '#555' }}>
                {desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Upload area */}
        <UploadArea
          onUploaded={() => {
            setTimeout(() => navigate('/knowledge'), 1500)
          }}
        />
      </div>
    </div>
  )
}
