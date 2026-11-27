import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react'
import { chatAPI, BASE_URL } from '../services/api'
import toast from 'react-hot-toast'

const ChatContext = createContext(null)

export const useChat = () => {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used inside ChatProvider')
  return ctx
}

let sessionIdCounter = 1
function makeSessionId() {
  return `session_${Date.now()}_${sessionIdCounter++}`
}

export function ChatProvider({ children }) {
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rag_chat_sessions') || '[]') }
    catch { return [] }
  })

  const [activeSessionId, setActiveSessionId] = useState(
    () => localStorage.getItem('rag_active_session') || null,
  )

  const [isGenerating, setIsGenerating] = useState(false)
  // elapsed seconds during generation — drives the live progress UI
  const [elapsed, setElapsed] = useState(0)

  const [imageHistory, setImageHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rag_image_history') || '[]') }
    catch { return [] }
  })

  const bottomRef      = useRef(null)
  const timerRef       = useRef(null)

  // ── Start / stop elapsed timer ──────────────────────────────────────────────
  const startTimer = useCallback(() => {
    setElapsed(0)
    timerRef.current = setInterval(() => {
      setElapsed((s) => s + 1)
    }, 1000)
  }, [])

  const stopTimer = useCallback(() => {
    clearInterval(timerRef.current)
    timerRef.current = null
  }, [])

  useEffect(() => () => stopTimer(), [stopTimer])

  // ── Persistence ─────────────────────────────────────────────────────────────
  const persist = useCallback((s) => {
    localStorage.setItem('rag_chat_sessions', JSON.stringify(s))
  }, [])

  const persistImages = useCallback((imgs) => {
    localStorage.setItem('rag_image_history', JSON.stringify(imgs))
  }, [])

  // ── Derived ─────────────────────────────────────────────────────────────────
  const activeSession = sessions.find((s) => s.id === activeSessionId) || null

  // ── Session management ──────────────────────────────────────────────────────
  const newSession = useCallback(() => {
    const id = makeSessionId()
    const session = { id, title: 'New Chat', messages: [], createdAt: new Date().toISOString() }
    setSessions((prev) => { const u = [session, ...prev]; persist(u); return u })
    setActiveSessionId(id)
    localStorage.setItem('rag_active_session', id)
    return id
  }, [persist])

  const switchSession = useCallback((id) => {
    setActiveSessionId(id)
    localStorage.setItem('rag_active_session', id)
  }, [])

  const deleteSession = useCallback((id) => {
    setSessions((prev) => { const u = prev.filter((s) => s.id !== id); persist(u); return u })
    if (activeSessionId === id) {
      setActiveSessionId(null)
      localStorage.removeItem('rag_active_session')
    }
  }, [activeSessionId, persist])

  const renameSession = useCallback((id, title) => {
    setSessions((prev) => {
      const u = prev.map((s) => s.id === id ? { ...s, title } : s)
      persist(u)
      return u
    })
  }, [persist])

  // ── Send message ─────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (text, style = 'detailed') => {
    let sessionId = activeSessionId

    if (!sessionId) {
      sessionId = makeSessionId()
      const session = {
        id: sessionId,
        title: text.slice(0, 40) || 'New Chat',
        messages: [],
        createdAt: new Date().toISOString(),
      }
      setSessions((prev) => { const u = [session, ...prev]; persist(u); return u })
      setActiveSessionId(sessionId)
      localStorage.setItem('rag_active_session', sessionId)
    }

    const userMsg = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }

    setSessions((prev) => {
      const u = prev.map((s) => {
        if (s.id !== sessionId) return s
        return {
          ...s,
          title: s.messages.length === 0 ? text.slice(0, 40) : s.title,
          messages: [...s.messages, userMsg],
        }
      })
      persist(u)
      return u
    })

    setIsGenerating(true)
    startTimer()

    try {
      const res  = await chatAPI.sendMessage(text, style)
      const data = res.data

      // Resolve browser-accessible image URL
      let imagePath = null
      if (data.image_url) {
        imagePath = `${BASE_URL}${data.image_url}`
      } else if (data.image_path) {
        const filename = data.image_path.replace(/\\/g, '/').split('/').pop()
        imagePath = `${BASE_URL}/storage/generated/${filename}`
      }

      const aiMsg = {
        id:         `msg_${Date.now() + 1}`,
        role:       'assistant',
        content:    data.reply || 'Image generated successfully.',
        imagePath,
        promptUsed: text,
        timestamp:  new Date().toISOString(),
      }

      setSessions((prev) => {
        const u = prev.map((s) =>
          s.id === sessionId ? { ...s, messages: [...s.messages, aiMsg] } : s,
        )
        persist(u)
        return u
      })

      if (imagePath) {
        const imgEntry = {
          id: `img_${Date.now()}`,
          imagePath,
          prompt:    text,
          style,
          timestamp: new Date().toISOString(),
          sessionId,
        }
        setImageHistory((prev) => {
          const u = [imgEntry, ...prev]
          persistImages(u)
          return u
        })
      }
    } catch (err) {
      const isTimeout = err.code === 'ECONNABORTED' || err.message?.includes('timeout')
      const detail    = err?.response?.data?.detail

      const errMsg = {
        id:        `msg_${Date.now() + 1}`,
        role:      'assistant',
        content:   isTimeout
          ? 'Generation timed out. The model is still loading or the image is taking very long. Try again — subsequent generations are much faster.'
          : detail || err.message || 'Failed to generate image.',
        isError:   true,
        timestamp: new Date().toISOString(),
      }

      setSessions((prev) => {
        const u = prev.map((s) =>
          s.id === sessionId ? { ...s, messages: [...s.messages, errMsg] } : s,
        )
        persist(u)
        return u
      })

      toast.error(isTimeout ? 'Generation timed out — model may still be loading' : 'Generation failed')
    } finally {
      stopTimer()
      setIsGenerating(false)
    }
  }, [activeSessionId, persist, persistImages, startTimer, stopTimer])

  // ── Image history ───────────────────────────────────────────────────────────
  const deleteImage = useCallback((id) => {
    setImageHistory((prev) => {
      const u = prev.filter((img) => img.id !== id)
      persistImages(u)
      return u
    })
  }, [persistImages])

  const clearImageHistory = useCallback(() => {
    setImageHistory([])
    localStorage.removeItem('rag_image_history')
  }, [])

  return (
    <ChatContext.Provider value={{
      sessions,
      activeSession,
      activeSessionId,
      isGenerating,
      elapsed,
      imageHistory,
      bottomRef,
      newSession,
      switchSession,
      deleteSession,
      renameSession,
      sendMessage,
      deleteImage,
      clearImageHistory,
    }}>
      {children}
    </ChatContext.Provider>
  )
}
