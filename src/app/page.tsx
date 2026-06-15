import Sidebar from '@/components/Sidebar'
import ChatInterface from '@/components/ChatInterface'

export default function HomePage() {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <ChatInterface />
      </main>
    </div>
  )
}