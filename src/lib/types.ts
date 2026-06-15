// src/lib/types.ts

export type DocType   = 'pdf' | 'docx' | 'xlsx' | 'txt' | 'csv'
export type DocStatus = 'processing' | 'ready' | 'error'

// Ek chat message ka structure
export interface Message {
  id:          string
  role:        'user' | 'assistant'
  content:     string
  timestamp:   string       // ISO string — Redux mein plain object chahiye
  sources?:    Source[]
  isStreaming?: boolean      // AI likh raha ho tab true
}

// Document source — AI ka jawab kis chunk se aaya
export interface Source {
  docId:   string
  docName: string
  chunk:   string
  score:   number           // 0 to 1 — kitna relevant hai
  page?:   number
}

// Uploaded document
export interface Document {
  id:          string
  filename:    string
  type:        DocType
  size:        number       // bytes mein
  uploadDate:  string
  department?: string
  project?:    string
  author?:     string
  tags?:       string[]
  status:      DocStatus
}