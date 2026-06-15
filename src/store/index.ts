// src/store/index.ts
import { createSlice, configureStore, PayloadAction } from '@reduxjs/toolkit'
import { Message, Document, Source } from '@/lib/types'
import { genId } from '@/lib/utils'

// ─────────────────────────────────────────────
// CHAT SLICE — messages, session, loading state
// ─────────────────────────────────────────────
interface ChatState {
  messages:       Message[]
  sessionId:      string    // n8n ko bhejne ke liye — memory ke liye
  isLoading:      boolean
  selectedDocIds: string[]  // chat filter — sirf inhi docs se jawab do
}

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages:       [],
    sessionId:      genId(),  // app start hote hi ek session ID banta hai
    isLoading:      false,
    selectedDocIds: [],
  } as ChatState,

  reducers: {
    // Naya message add karo (user ya assistant)
    addMessage(state, action: PayloadAction<Pick<Message, 'role' | 'content' | 'isStreaming'>>) {
      state.messages.push({
        id:        genId(),
        timestamp: new Date().toISOString(),
        sources:   [],
        ...action.payload,
      })
    },

    // Streaming ke waqt — last message mein text add karte jao
    appendToLast(state, action: PayloadAction<string>) {
      const last = state.messages.at(-1)
      if (last?.role === 'assistant') {
        last.content += action.payload
      }
    },

    // Streaming khatam — sources add karo, isStreaming false karo
    finishLast(state, action: PayloadAction<{ sources: Source[] }>) {
      const last = state.messages.at(-1)
      if (last?.role === 'assistant') {
        last.isStreaming = false
        last.sources     = action.payload.sources
      }
    },

    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
    },

    // Naya conversation shuru karo
    newSession(state) {
      state.messages       = []
      state.sessionId      = genId()
      state.selectedDocIds = []
    },

    // Document select/deselect karo chat filter ke liye
    toggleDoc(state, action: PayloadAction<string>) {
      const i = state.selectedDocIds.indexOf(action.payload)
      if (i === -1) state.selectedDocIds.push(action.payload)
      else          state.selectedDocIds.splice(i, 1)
    },

    clearDocs(state) {
      state.selectedDocIds = []
    },
  },
})

// ─────────────────────────────────────────────
// DOCS SLICE — uploaded documents ki list
// ─────────────────────────────────────────────
interface DocsState {
  documents:   Document[]
  isUploading: boolean
}

const docsSlice = createSlice({
  name: 'docs',
  initialState: {
    documents:   [],
    isUploading: false,
  } as DocsState,

  reducers: {
    // n8n se documents load hone ke baad
    setDocuments(state, action: PayloadAction<Document[]>) {
      state.documents = action.payload
    },

    // Upload ke baad list mein sabse upar add karo
    prependDocument(state, action: PayloadAction<Document>) {
      state.documents.unshift(action.payload)
    },

    // Delete karne ke baad list se hatao
    removeDocument(state, action: PayloadAction<string>) {
      state.documents = state.documents.filter(d => d.id !== action.payload)
    },

    // Processing → Ready status update
    setDocStatus(state, action: PayloadAction<{ id: string; status: Document['status'] }>) {
      const doc = state.documents.find(d => d.id === action.payload.id)
      if (doc) doc.status = action.payload.status
    },

    setUploading(state, action: PayloadAction<boolean>) {
      state.isUploading = action.payload
    },
  },
})

// ─────────────────────────────────────────────
// STORE — dono slices ko combine karo
// ─────────────────────────────────────────────
export const store = configureStore({
  reducer: {
    chat: chatSlice.reducer,
    docs: docsSlice.reducer,
  },
  // Date objects serialize nahi hote — isliye check off
  middleware: gDM => gDM({ serializableCheck: false }),
})

// Actions export karo — components mein use honge
export const chatActions = chatSlice.actions
export const docsActions = docsSlice.actions

// Types export karo — useSelector mein use honge
export type RootState   = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch