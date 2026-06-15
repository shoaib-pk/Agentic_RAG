'use client'
import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, CheckCircle, Loader } from 'lucide-react'

// Pipeline ke steps
const PIPELINE = ['Upload', 'Chunk', 'Embed', 'Pinecone', 'Ready']

function formatBytes(bytes: number) {
  if (bytes >= 1024*1024) return `${(bytes/1024/1024).toFixed(1)} MB`
  return `${(bytes/1024).toFixed(0)} KB`
}

interface FileItem {
  file:   File
  status: 'pending' | 'uploading' | 'done' | 'error'
}

export default function FileUpload() {
  const [files,    setFiles]    = useState<FileItem[]>([])
  const [pipeStep, setPipeStep] = useState(-1)
  const [meta,     setMeta]     = useState({
    department: '', project: '', author: '', tags: '',
  })

  const onDrop = useCallback((accepted: File[]) => {
    setFiles(prev => [...prev, ...accepted.map(f => ({ file: f, status: 'pending' as const }))])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'text/plain': ['.txt'],
      'text/csv':   ['.csv'],
    },
    maxSize: 50 * 1024 * 1024,
  })

  // Upload simulation — baad mein real n8n call hoga
const handleUpload = async () => {
  const pending = files.filter(f => f.status === 'pending')
  if (!pending.length) return

  for (let i = 0; i < files.length; i++) {
    if (files[i].status !== 'pending') continue

    // Status uploading
    setFiles(prev => prev.map((f, j) =>
      j === i ? { ...f, status: 'uploading' } : f
    ))
    setPipeStep(0) // Upload step

    try {
      // FormData banao
      const formData = new FormData()
      formData.append('file', files[i].file)
      formData.append('type', 'upload')
      formData.append('department', meta.department || 'general')
      formData.append('project',    meta.project    || '')
      formData.append('author',     meta.author     || '')
      formData.append('tags',       meta.tags        || '')
      formData.append('namespace',
        meta.department
          ? meta.department.toLowerCase().replace(/\s+/g, '-')
          : 'general'
      )

      setPipeStep(1) // Chunk

      // n8n ko bhejo
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_N8N_URL}/webhook/ai-assistant`,
        { method: 'POST', body: formData }
      )

      setPipeStep(2) // Embed
      await new Promise(r => setTimeout(r, 300))
      setPipeStep(3) // Pinecone
      await new Promise(r => setTimeout(r, 300))
      setPipeStep(4) // Ready

      if (!res.ok) throw new Error('Upload failed')

      setFiles(prev => prev.map((f, j) =>
        j === i ? { ...f, status: 'done' } : f
      ))

    } catch (err) {
      setFiles(prev => prev.map((f, j) =>
        j === i ? { ...f, status: 'error' } : f
      ))
      setPipeStep(-1)
      console.error('Upload error:', err)
    }
  }
}

  const removeFile = (i: number) =>
    setFiles(prev => prev.filter((_, j) => j !== i))

  const pendingCount = files.filter(f => f.status === 'pending').length
  const allDone      = files.length > 0 && files.every(f => f.status === 'done')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>

      {/* ── HEADER ── */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid #2a3147', flexShrink: 0 }}>
        <h1 style={{ fontSize: 15, fontWeight: 600, color: '#e8eaf0' }}>Upload Documents</h1>
        <p style={{ fontSize: 11, color: '#4a5270', marginTop: 1 }}>
          n8n Webhook → Chunk → Embed → Pinecone → Ready
        </p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>

        {/* ── PIPELINE VISUAL ── */}
        <div style={{
          background: '#1a1f2e', border: '1px solid #2a3147',
          borderRadius: 10, padding: '14px 18px',
        }}>
          <p style={{ fontSize: 10, color: '#4a5270', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            n8n processing pipeline
          </p>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {PIPELINE.map((step, i) => (
              <div key={step} style={{ display: 'flex', alignItems: 'center', flex: i < PIPELINE.length - 1 ? 1 : 'none' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                  {/* Step circle */}
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: pipeStep >= i ? '#1e1f3a' : '#141720',
                    border: `1px solid ${pipeStep >= i ? '#6366f1' : '#2a3147'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.3s',
                  }}>
                    {pipeStep > i
                      ? <CheckCircle size={13} color="#22c55e" />
                      : pipeStep === i
                      ? <Loader size={13} color="#6366f1" className="pulse" />
                      : <span style={{ fontSize: 10, color: '#4a5270' }}>{i+1}</span>
                    }
                  </div>
                  <span style={{ fontSize: 9, color: pipeStep >= i ? '#a5b4fc' : '#4a5270', whiteSpace: 'nowrap' }}>
                    {step}
                  </span>
                </div>
                {/* Connector line */}
                {i < PIPELINE.length - 1 && (
                  <div style={{
                    flex: 1, height: 1, margin: '0 6px', marginBottom: 16,
                    background: pipeStep > i ? '#6366f1' : '#2a3147',
                    transition: 'background 0.3s',
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── DROPZONE ── */}
        <div
          {...getRootProps()}
          style={{
            border: `2px dashed ${isDragActive ? '#6366f1' : '#3a4560'}`,
            borderRadius: 12, padding: '32px 24px',
            textAlign: 'center', cursor: 'pointer',
            background: isDragActive ? '#1e1f3a' : '#1a1f2e',
            transition: 'all 0.15s',
          }}
        >
          <input {...getInputProps()} />
          <Upload size={26} color={isDragActive ? '#6366f1' : '#4a5270'} style={{ margin: '0 auto 10px', display: 'block' }} />
          <p style={{ fontSize: 13, fontWeight: 500, color: isDragActive ? '#a5b4fc' : '#e8eaf0', marginBottom: 4 }}>
            {isDragActive ? 'Yahan release karein' : 'Files yahan drag karein ya click karein'}
          </p>
          <p style={{ fontSize: 11, color: '#4a5270' }}>
            PDF, DOCX, XLSX, TXT, CSV &nbsp;·&nbsp; Max 50MB
          </p>
        </div>

        {/* ── METADATA FIELDS ── */}
        <div>
          <p style={{ fontSize: 10, color: '#4a5270', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Metadata (Optional)
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {([
              ['department', 'Department', 'e.g. Finance, HR, Tech'],
              ['project',    'Project',    'e.g. Q4 Report'],
              ['author',     'Author',     'e.g. Ali Hassan'],
              ['tags',       'Tags',       'invoice, 2024, q4'],
            ] as const).map(([key, label, ph]) => (
              <div key={key}>
                <label style={{ fontSize: 11, color: '#8892aa', display: 'block', marginBottom: 5 }}>
                  {label}
                </label>
                <input
                  value={meta[key]}
                  onChange={e => setMeta(p => ({ ...p, [key]: e.target.value }))}
                  placeholder={ph}
                  style={{
                    width: '100%', padding: '7px 10px',
                    background: '#141720', border: '1px solid #2a3147',
                    borderRadius: 7, fontSize: 12, color: '#e8eaf0',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* ── FILE LIST ── */}
        {files.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {files.map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', background: '#141720',
                border: `1px solid ${item.status === 'done' ? '#22c55e' : '#2a3147'}`,
                borderRadius: 8,
              }}>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 12, fontWeight: 500, color: '#e8eaf0' }}>
                    {item.file.name}
                  </p>
                  <p style={{ fontSize: 10, color: '#4a5270', marginTop: 1 }}>
                    {formatBytes(item.file.size)}
                  </p>
                </div>
                {item.status === 'done'
                  ? <CheckCircle size={15} color="#22c55e" />
                  : item.status === 'uploading'
                  ? <Loader size={15} color="#6366f1" className="pulse" />
                  : (
                    <button onClick={() => removeFile(i)} style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#4a5270', padding: 2,
                    }}>
                      <X size={14} />
                    </button>
                  )
                }
              </div>
            ))}
          </div>
        )}

        {/* ── UPLOAD BUTTON ── */}
        {pendingCount > 0 && (
          <button
            onClick={handleUpload}
            style={{
              width: '100%', padding: '11px',
              background: '#6366f1', border: 'none',
              borderRadius: 9, color: '#fff',
              fontSize: 13, fontWeight: 500, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            <Upload size={14} />
            Upload & Process via n8n ({pendingCount} file{pendingCount > 1 ? 's' : ''})
          </button>
        )}

        {/* ── SUCCESS MESSAGE ── */}
        {allDone && (
          <div style={{
            textAlign: 'center', padding: '12px',
            background: '#0f2e1a', border: '1px solid #22c55e', borderRadius: 9,
          }}>
            <CheckCircle size={16} color="#22c55e" style={{ display: 'inline-block', marginRight: 8 }} />
            <span style={{ fontSize: 13, color: '#4ade80' }}>
              Sab files Pinecone mein index ho gayi! Chat mein istemal kar sakte hain.
            </span>
          </div>
        )}

      </div>
    </div>
  )
}