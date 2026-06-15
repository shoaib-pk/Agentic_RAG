'use client'
import { useState, useEffect } from 'react'
import { FileText, CheckCircle, Loader, Search } from 'lucide-react'
import type { Document, DocType, DocStatus } from '@/lib/types'
import { getDocs } from '@/lib/api'

// ─── Supabase row → frontend Document type ───
// Supabase columns: doc_id, file_name, namespace, department, file_type,
//                   char_count, word_count, status, created_at, updated_at

interface SupabaseRow {
  doc_id?: string
  id?: string
  file_name?: string
  file_type?: string
  department?: string
  status?: string
  created_at?: string
}

function mapRow(row: SupabaseRow): Document {
  return {
    id:         row.doc_id || row.id || `doc_${Date.now()}`,  // ✅ ہمیشہ string
    filename:   row.file_name ?? 'unknown',
    type:       ((row.file_type ?? 'txt').toLowerCase() as DocType), // ✅ cast as DocType
    size:       0,
    uploadDate: row.created_at ?? new Date().toISOString(),
    department: row.department ?? undefined,
    project:    undefined,
    tags:       row.department ? [row.department] : [],
    status:     (row.status === 'ready' ? 'ready' : 'processing') as DocStatus, // ✅ cast
  }
}
// File type ke hisaab se color
function typeColor(type: string) {
  const map: Record<string, { bg: string; color: string }> = {
    pdf:  { bg: '#2a0d0d', color: '#ef4444' },
    docx: { bg: '#0d1226', color: '#3b82f6' },
    xlsx: { bg: '#0d1f0d', color: '#22c55e' },
    txt:  { bg: '#1a120d', color: '#f59e0b' },
    csv:  { bg: '#160d26', color: '#a855f7' },
  }
  return map[type] ?? { bg: '#1a1f2e', color: '#8892aa' }
}

const TYPE_TABS = ['All', 'PDF', 'DOCX', 'XLSX', 'TXT', 'CSV']

export default function DocumentsList() {
  // ── Documents local state mein ──
  const [docs,    setDocs]    = useState<Document[]>([])
  const [search,  setSearch]  = useState('')
  const [typeTab, setTypeTab] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  // ── Page khulte hi n8n se asli documents lao ──
useEffect(() => {
  let cancelled = false
  async function load() {
    setLoading(true)
    setError(null)
    try {
      const raw  = await getDocs()
      const rows = Array.isArray(raw) ? raw : (raw?.data ?? raw?.documents ?? [])
      const mapped = rows.map(mapRow)
      if (!cancelled) setDocs(mapped)
    } catch (e: unknown) {  // ✅ any کی جگہ unknown
      if (!cancelled) {
        const errorMessage = e instanceof Error ? e.message : 'Documents load nahi ho sake'
        setError(errorMessage)
      }
    } finally {
      if (!cancelled) setLoading(false)
    }
  }
  load()
  return () => { cancelled = true }
}, [])

  // Filter logic
  const filtered = docs.filter(d => {
    const matchType   = typeTab === 'All' || d.type.toUpperCase() === typeTab
    const matchSearch = !search ||
      d.filename.toLowerCase().includes(search.toLowerCase()) ||
      d.department?.toLowerCase().includes(search.toLowerCase()) ||
      d.project?.toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  // Stats
  const total      = docs.length
  const ready      = docs.filter(d => d.status === 'ready').length
  const processing = docs.filter(d => d.status === 'processing').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* ── HEADER ── */}
      <div style={{ padding: '14px 22px', borderBottom: '1px solid #2a3147', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div>
            <h1 style={{ fontSize: 15, fontWeight: 600, color: '#e8eaf0' }}>Documents</h1>
            <p style={{ fontSize: 11, color: '#4a5270', marginTop: 1 }}>
              Pinecone indexed · n8n managed
            </p>
          </div>
        </div>

        {/* Stats bar */}
        <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
          {[
            { label: 'Total docs', val: total,      color: '#e8eaf0' },
            { label: 'Indexed',    val: ready,      color: '#22c55e' },
            { label: 'Processing', val: processing, color: '#f59e0b' },
          ].map(({ label, val, color }) => (
            <div key={label}>
              <span style={{ fontSize: 20, fontWeight: 600, color }}>{val}</span>
              <span style={{ fontSize: 10, color: '#4a5270', marginLeft: 5 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: 10 }}>
          <Search size={13} style={{
            position: 'absolute', left: 10, top: '50%',
            transform: 'translateY(-50%)', color: '#4a5270',
          }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Document ya project search karein..."
            style={{
              width: '100%', padding: '7px 10px 7px 30px',
              background: '#1a1f2e', border: '1px solid #2a3147',
              borderRadius: 8, fontSize: 12, color: '#e8eaf0',
            }}
          />
        </div>

        {/* Type filter pills */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {TYPE_TABS.map(t => (
            <button key={t}
              onClick={() => setTypeTab(t)}
              style={{
                padding: '4px 12px', borderRadius: 20, fontSize: 11,
                border: `1px solid ${typeTab === t ? '#6366f1' : '#2a3147'}`,
                background: typeTab === t ? '#1e1f3a' : 'transparent',
                color: typeTab === t ? '#a5b4fc' : '#8892aa',
                cursor: 'pointer',
              }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* ── DOC GRID ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 22px' }}>

        {/* Loading */}
        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 40, color: '#8892aa', fontSize: 13 }}>
            <Loader size={16} className="pulse" /> Documents is loading now...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div style={{
            textAlign: 'center', padding: 20, fontSize: 12, color: '#fca5a5',
            background: '#2a0d0d', border: '1px solid #ef4444', borderRadius: 9,
          }}>
            {error}
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 40, color: '#4a5270', fontSize: 13 }}>
            No document found. Please upload a file from the Upload page first.
          </div>
        )}

        {/* Grid */}
        {!loading && !error && filtered.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {filtered.map(doc => {
              const { bg, color } = typeColor(doc.type)
              return (
                <div
                  key={doc.id}
                  style={{
                    background: '#1a1f2e',
                    border: '1px solid #2a3147',
                    borderRadius: 10, padding: '12px 14px',
                  }}
                >
                  {/* Top row: icon + name + status */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: bg, display: 'flex',
                        alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                      }}>
                        <FileText size={15} color={color} />
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 500, color: '#e8eaf0', lineHeight: 1.3 }}>
                          {doc.filename.length > 24 ? doc.filename.slice(0, 24) + '…' : doc.filename}
                        </div>
                        <div style={{ fontSize: 10, color: '#4a5270', marginTop: 1 }}>
                          {new Date(doc.uploadDate).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                    {/* Status badge */}
                    <span style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      fontSize: 10, padding: '3px 8px', borderRadius: 20,
                      flexShrink: 0, height: 'fit-content',
                      background: doc.status === 'ready' ? '#0f2e1a' : '#1e1a0a',
                      border: `1px solid ${doc.status === 'ready' ? '#22c55e' : '#f59e0b'}`,
                      color: doc.status === 'ready' ? '#4ade80' : '#fbbf24',
                    }}>
                      {doc.status === 'ready'
                        ? <><CheckCircle size={9} /> Ready</>
                        : <><Loader size={9} className="pulse" /> Processing</>
                      }
                    </span>
                  </div>

                  {/* Tags */}
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {(doc.tags ?? []).map(tag => (
                      <span key={tag} style={{
                        fontSize: 9, padding: '2px 7px', borderRadius: 10,
                        background: '#0d0f14', border: '1px solid #2a3147',
                        color: '#4a5270',
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
