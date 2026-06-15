// src/components/Providers.tsx
'use client'
// Redux Provider — poori app ko wrap karta hai
// Isliye 'use client' — Redux browser pe chalta hai, server pe nahi

import { Provider } from 'react-redux'
import { store } from '@/store'

export default function Providers({ children }: { children: React.ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}