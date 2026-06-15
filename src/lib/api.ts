// src/lib/api.ts

const N8N = process.env.NEXT_PUBLIC_N8N_URL ?? 'http://localhost:5678'
const WEBHOOK = `${N8N}/webhook/ai-assistant`

// ─── 1. Document Upload ───────────────────────────────────
export async function uploadDoc(
  file: File,
  meta: { department?: string; project?: string; author?: string; tags?: string }
) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', 'upload')        // ← switch node ko batao
  formData.append('department', meta.department ?? 'general')
  formData.append('project',    meta.project    ?? '')
  formData.append('author',     meta.author     ?? '')
  formData.append('tags',       meta.tags        ?? '')
  // Namespace: department se banao
  formData.append('namespace',
    meta.department
      ? meta.department.toLowerCase().replace(/\s+/g, '-')
      : 'general'
  )

  const res = await fetch(WEBHOOK, { method: 'POST', body: formData })
  if (!res.ok) throw new Error('Upload failed')
  return res.json()
  // n8n returns: { success: true, docId, filename, namespace, chunkCount }
}

// ─── 2. Chat / Agentic RAG ────────────────────────────────
export async function sendChat(
  query:          string,
  sessionId:      string,
  selectedDocIds: string[] = []
) {
  const res = await fetch(WEBHOOK, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type:      'chat',           // ← switch node ko batao
      query,
      sessionId,
      selectedDocIds,
    }),
  })
  if (!res.ok) throw new Error('Chat failed')
  return res.json()
  // n8n returns: { answer, sources: [{docName, chunk, score, namespace}] }
}

// ─── 3. Documents List ────────────────────────────────────
export async function getDocs() {
  const res = await fetch(WEBHOOK, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'docs' }),
  })
  if (!res.ok) throw new Error('Failed to get docs')
  return res.json()
  // n8n returns: [ { id, filename, namespace, status, uploadDate ... } ]
}

// ─── 4. Delete Document ───────────────────────────────────
export async function deleteDoc(docId: string, namespace: string) {
  const res = await fetch(WEBHOOK, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type: 'delete', docId, namespace }),
  })
  if (!res.ok) throw new Error('Delete failed')
  return res.json()
}