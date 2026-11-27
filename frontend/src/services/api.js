import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

// ── Base instance ─────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  // Image generation (Stable Diffusion / FLUX) can take 5-20 min on CPU.
  // We set NO timeout here and let the caller supply one if needed.
  timeout: 0,
})

// ── Request interceptor ───────────────────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error),
)

// ── Response interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

// ── Chat / Generation ─────────────────────────────────────────────────────────
export const chatAPI = {
  /**
   * Send a chat message.  Returns { reply, image_path, image_url }.
   * No timeout — generation on CPU can take many minutes.
   */
  sendMessage: (message, style = 'detailed', topK = 5) =>
    api.post('/api/chat-image', { message, style, top_k: topK }),

  generateImage: (prompt, style = 'detailed', topK = 5) =>
    api.post('/api/generate-image', { prompt, style, top_k: topK }),
}

// ── Upload ────────────────────────────────────────────────────────────────────
export const uploadAPI = {
  uploadFile: (file, onProgress) => {
    const form = new FormData()
    form.append('file', file)
    return api.post('/api/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total))
      },
    })
  },
  getDocuments: () => api.get('/api/documents'),
  deleteDocument: (id) => api.delete(`/api/documents/${id}`),
}

// ── Images ────────────────────────────────────────────────────────────────────
export const imagesAPI = {
  getHistory:  () => api.get('/api/images/history'),
  deleteImage: (id) => api.delete(`/api/images/${id}`),
}

// ── RAG ───────────────────────────────────────────────────────────────────────
export const ragAPI = {
  retrieve:       (query, topK = 5) => api.post('/api/rag/retrieve', { query, top_k: topK }),
  getKnowledgeBase: () => api.get('/api/knowledge-base'),
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  login:      (credentials) => api.post('/api/auth/login', credentials),
  register:   (data)        => api.post('/api/auth/register', data),
  getProfile: ()            => api.get('/api/user/profile'),
}

export { BASE_URL }
export default api
