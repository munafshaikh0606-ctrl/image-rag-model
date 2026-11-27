import { useState } from 'react'
import { motion } from 'framer-motion'
import { RiSettings3Line, RiSaveLine, RiCheckLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

export default function Settings() {
  const [saved, setSaved] = useState(false)
  const [form, setForm] = useState({
    apiUrl: localStorage.getItem('rag_api_url') || 'http://localhost:8000',
    defaultStyle: localStorage.getItem('rag_default_style') || 'detailed',
    topK: localStorage.getItem('rag_top_k') || '5',
    username: localStorage.getItem('rag_username') || 'User',
  })

  const handleSave = () => {
    localStorage.setItem('rag_api_url', form.apiUrl)
    localStorage.setItem('rag_default_style', form.defaultStyle)
    localStorage.setItem('rag_top_k', form.topK)
    localStorage.setItem('rag_username', form.username)
    setSaved(true)
    toast.success('Settings saved')
    setTimeout(() => setSaved(false), 2000)
  }

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }))

  return (
    <div className="h-full overflow-y-auto" style={{ background: '#000' }}>
      <div className="max-w-2xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: '#111', border: '1px solid #2a2a2a' }}
          >
            <RiSettings3Line size={18} style={{ color: '#BFFF00' }} />
          </div>
          <div>
            <h1
              className="text-xl font-bold"
              style={{ fontFamily: 'Space Grotesk, sans-serif', color: '#fff' }}
            >
              Settings
            </h1>
            <p className="text-xs" style={{ color: '#555' }}>
              Configure your RAG pipeline and preferences
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <Section title="Connection">
            <Field label="Backend API URL">
              <input
                value={form.apiUrl}
                onChange={(e) => update('apiUrl', e.target.value)}
                className="input-field"
              />
            </Field>
          </Section>

          <Section title="Generation Defaults">
            <Field label="Default Style">
              <select
                value={form.defaultStyle}
                onChange={(e) => update('defaultStyle', e.target.value)}
                className="input-field"
              >
                {['detailed', 'photorealistic', 'anime', 'sketch', 'cinematic', 'abstract'].map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="RAG Top-K Results">
              <input
                type="number"
                min={1}
                max={20}
                value={form.topK}
                onChange={(e) => update('topK', e.target.value)}
                className="input-field"
              />
            </Field>
          </Section>

          <Section title="Profile">
            <Field label="Display Name">
              <input
                value={form.username}
                onChange={(e) => update('username', e.target.value)}
                className="input-field"
              />
            </Field>
          </Section>

          <Section title="Data Management">
            <div className="grid grid-cols-2 gap-3">
              <DangerBtn
                label="Clear Chat History"
                onClick={() => {
                  localStorage.removeItem('rag_chat_sessions')
                  localStorage.removeItem('rag_active_session')
                  toast.success('Chat history cleared — refresh to apply')
                }}
              />
              <DangerBtn
                label="Clear Image History"
                onClick={() => {
                  localStorage.removeItem('rag_image_history')
                  toast.success('Image history cleared — refresh to apply')
                }}
              />
            </div>
          </Section>

          {/* Save */}
          <motion.button
            onClick={handleSave}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="w-full py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2"
            style={{
              background: 'linear-gradient(135deg, #BFFF00, #888)',
              color: '#000',
            }}
          >
            {saved ? <RiCheckLine size={16} /> : <RiSaveLine size={16} />}
            {saved ? 'Saved!' : 'Save Settings'}
          </motion.button>
        </div>
      </div>

      <style>{`
        .input-field {
          width: 100%;
          background: #0d0d0d;
          border: 1px solid #2a2a2a;
          border-radius: 10px;
          padding: 10px 14px;
          font-size: 13px;
          color: #e0e0e0;
          outline: none;
          font-family: Inter, sans-serif;
          transition: border-color 0.2s;
        }
        .input-field:focus { border-color: #BFFF00; }
        .input-field option { background: #111; }
      `}</style>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl p-6 space-y-4"
      style={{ background: '#0d0d0d', border: '1px solid #1a1a1a' }}
    >
      <h2 className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#555' }}>
        {title}
      </h2>
      {children}
    </motion.div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs mb-1.5" style={{ color: '#888' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function DangerBtn({ label, onClick }) {
  const [confirm, setConfirm] = useState(false)
  return (
    <button
      onClick={() => {
        if (confirm) { onClick(); setConfirm(false) }
        else { setConfirm(true); setTimeout(() => setConfirm(false), 3000) }
      }}
      className="py-2.5 px-4 rounded-xl text-xs transition-all"
      style={{
        background: confirm ? 'rgba(255,100,100,0.1)' : '#111',
        border: `1px solid ${confirm ? '#ff6b6b' : '#2a2a2a'}`,
        color: confirm ? '#ff6b6b' : '#888',
      }}
    >
      {confirm ? `Confirm: ${label}` : label}
    </button>
  )
}
