// src/app/layout.tsx
import type { Metadata } from 'next'

// @ts-ignore
import './globals.css'
import Providers from '@/components/Providers'

export const metadata: Metadata = {
  title: 'AI Intelligence Assistant',
  description: 'Enterprise RAG powered by n8n + Pinecone',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* Providers se wrap kiya — ab poori app mein Redux accessible hai */}
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}