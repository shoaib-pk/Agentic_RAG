import Sidebar from '@/components/Sidebar'
import FileUpload from '@/components/FileUpload'

export default function UploadPage() {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar />
      <main style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <FileUpload />
      </main>
    </div>
  )
}