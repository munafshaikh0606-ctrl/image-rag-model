import ChatWindow from '../components/ChatWindow'
import ImagePanel from '../components/ImagePanel'
import { useChat } from '../context/ChatContext'

export default function Chat() {
  const { activeSession } = useChat()

  // Check if the latest message has an image
  const messages = activeSession?.messages || []
  const latestImages = messages
    .filter((m) => m.imagePath)
    .slice(-3)
    .reverse()

  return (
    <div className="flex h-full" style={{ background: '#000' }}>
      {/* Main chat area */}
      <div className="flex-1 min-w-0">
        <ChatWindow />
      </div>

      {/* Right image panel (only visible when images exist) */}
      {latestImages.length > 0 && (
        <div
          className="w-72 flex-shrink-0 border-l hidden lg:flex flex-col"
          style={{ borderColor: '#1a1a1a', background: '#0B0B0B' }}
        >
          <ImagePanel images={latestImages} />
        </div>
      )}
    </div>
  )
}
