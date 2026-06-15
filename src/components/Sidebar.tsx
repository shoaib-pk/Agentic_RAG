'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { MessageSquare, FolderOpen, Upload, Plus, Sparkles, Settings } from 'lucide-react'
import { useAppDispatch } from '@/store/hooks'
import { chatActions } from '@/store'

const NAV_ITEMS = [
  { href: '/',          icon: MessageSquare, label: 'Chat'      },
  { href: '/documents', icon: FolderOpen,    label: 'Documents' },
  { href: '/upload',    icon: Upload,        label: 'Upload'    },
]

export default function Sidebar() {
  const pathname = usePathname()
  const dispatch = useAppDispatch()

  return (
    <aside style={{
      width: 228,
      minHeight: '100vh',
      background: '#141720',
      borderRight: '1px solid #2a3147',
      display: 'flex',
      flexDirection: 'column',
      flexShrink: 0,
    }}>

      {/* ── LOGO SECTION ── */}
      <div style={{
        padding: '18px 16px 14px',
        borderBottom: '1px solid #2a3147',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <div style={{
          width: 34, height: 34,
          borderRadius: 10,
          background: '#6366f1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Sparkles size={17} color="#fff" />
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#e8eaf0' }}>
            AI Intelligence
          </div>
          <div style={{ fontSize: 10, color: '#4a5270', marginTop: 1 }}>
            Project Assistant
          </div>
        </div>
      </div>

      {/* ── NEW CHAT BUTTON ── */}
      <div style={{ padding: '12px 10px 6px' }}>
        <button
          onClick={() => dispatch(chatActions.newSession())}
          style={{
            width: '100%',
            padding: '8px 12px',
            background: '#1e1f3a',
            border: '1px solid #6366f1',
            borderRadius: 8,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: '#a5b4fc',
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          <Plus size={14} />
          New conversation
        </button>
      </div>

      {/* ── NAVIGATION ── */}
      <nav style={{ padding: '4px 8px' }}>
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href
          return (
            <Link
              key={href}
              href={href}
              style={{ textDecoration: 'none' }}
            >
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 9,
                padding: '8px 10px',
                borderRadius: 8,
                marginBottom: 2,
                background: isActive ? '#1f2535' : 'transparent',
                color: isActive ? '#e8eaf0' : '#8892aa',
                fontSize: 13,
                fontWeight: isActive ? 500 : 400,
                cursor: 'pointer',
                transition: 'all 0.12s',
              }}>
                <Icon size={16} />
                {label}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* ── SPACER ── */}
      <div style={{ flex: 1 }} />

      {/* ── BOTTOM STATUS ── */}
      <div style={{
        padding: '10px 12px',
        borderTop: '1px solid #2a3147',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '4px 6px' }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#22c55e',
          }} />
          <span style={{ fontSize: 10, color: '#4a5270' }}>n8n:</span>
          <span style={{ fontSize: 10, color: '#8892aa' }}>localhost:5678</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '4px 6px' }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#a855f7',
          }} />
          <span style={{ fontSize: 10, color: '#4a5270' }}>Pinecone:</span>
          <span style={{ fontSize: 10, color: '#8892aa' }}>connected</span>
        </div>

        <Link href="/settings" style={{ textDecoration: 'none' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 6px', marginTop: 4, borderRadius: 7,
            color: '#4a5270', fontSize: 11, cursor: 'pointer',
          }}>
            <Settings size={13} />
            Settings
          </div>
        </Link>
      </div>

    </aside>
  )
}