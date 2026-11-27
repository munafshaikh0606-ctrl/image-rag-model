import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ChatProvider } from './context/ChatContext'
import MainLayout from './layouts/MainLayout'

const Dashboard   = lazy(() => import('./pages/Dashboard'))
const Chat        = lazy(() => import('./pages/Chat'))
const ChatHistory = lazy(() => import('./pages/ChatHistory'))
const ImageHistory = lazy(() => import('./pages/ImageHistory'))
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'))
const Upload      = lazy(() => import('./pages/Upload'))
const Settings    = lazy(() => import('./pages/Settings'))

function PageLoader() {
  return (
    <div className="flex-1 flex items-center justify-center h-full" style={{ background: '#000' }}>
      <div
        className="w-8 h-8 rounded-full border-2"
        style={{
          borderColor: '#BFFF00',
          borderTopColor: 'transparent',
          animation: 'spin 0.8s linear infinite',
        }}
      />
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

export default function App() {
  return (
    <ChatProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="chat" element={<Chat />} />
              <Route path="history" element={<ChatHistory />} />
              <Route path="images" element={<ImageHistory />} />
              <Route path="knowledge" element={<KnowledgeBase />} />
              <Route path="upload" element={<Upload />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ChatProvider>
  )
}
