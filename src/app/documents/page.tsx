import Sidebar from '@/components/Sidebar'
import DocumentsList from '@/components/DocumentsList'

export default function DocumentsPage() {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <DocumentsList />
      </main>
    </div>
  )
}