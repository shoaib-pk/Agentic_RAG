// src/lib/utils.ts

// Unique ID generate karna (UUID ke bina)
export function genId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

// Bytes ko readable format mein
// 1500000 → "1.5 MB"
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  if (bytes >= 1024)        return `${(bytes / 1024).toFixed(0)} KB`
  return `${bytes} B`
}

// ISO string → "02:30 PM"
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-PK', {
    hour: '2-digit', minute: '2-digit',
  })
}

// Lambi string ko cut karo
// "Hello World this is long" → "Hello World thi…"
export function truncate(str: string, len: number): string {
  return str.length > len ? str.slice(0, len) + '…' : str
}

// Document type ke hisaab se color
export function docTypeColor(type: string): { bg: string; color: string } {
  const map: Record<string, { bg: string; color: string }> = {
    pdf:  { bg: '#2a0d0d', color: '#ef4444' },
    docx: { bg: '#0d1226', color: '#3b82f6' },
    xlsx: { bg: '#0d1f0d', color: '#22c55e' },
    txt:  { bg: '#1a120d', color: '#f59e0b' },
    csv:  { bg: '#160d26', color: '#a855f7' },
  }
  return map[type] ?? { bg: '#1a1f2e', color: '#8892aa' }
}