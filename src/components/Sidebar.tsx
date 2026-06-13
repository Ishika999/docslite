'use client'
import { Document } from '@/lib/supabase'

type Props = {
  ownedDocs: Document[]
  sharedDocs: Document[]
  activeDocId: string | null
  onSelect: (id: string) => void
  onNew: () => void
  onUpload: () => void
  loading: boolean
}

export default function Sidebar({ ownedDocs, sharedDocs, activeDocId, onSelect, onNew, onUpload, loading }: Props) {
  return (
    <aside style={{ width: 220, background: 'var(--bg)', borderRight: '0.5px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' }}>
      <div style={{ padding: '10px 10px 6px' }}>
        <button onClick={onNew} style={{ width: '100%', padding: '8px 12px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 16 }}>＋</span> New document
        </button>
      </div>

      <SectionLabel label="My documents" />
      {loading ? (
        <div style={{ padding: '8px 14px', fontSize: 12, color: 'var(--text3)' }}>Loading…</div>
      ) : ownedDocs.length === 0 ? (
        <div style={{ padding: '8px 14px', fontSize: 12, color: 'var(--text3)' }}>No documents yet</div>
      ) : ownedDocs.map(doc => (
        <DocItem key={doc.id} doc={doc} active={doc.id === activeDocId} onClick={() => onSelect(doc.id)} badge={null} />
      ))}

      <SectionLabel label="Shared with me" />
      {sharedDocs.length === 0 ? (
        <div style={{ padding: '8px 14px', fontSize: 12, color: 'var(--text3)' }}>Nothing shared</div>
      ) : sharedDocs.map(doc => (
        <DocItem key={doc.id} doc={doc} active={doc.id === activeDocId} onClick={() => onSelect(doc.id)}
          badge={`from ${(doc as any).owner?.name || 'someone'}`} />
      ))}

      <div style={{ flex: 1 }} />
      <div style={{ padding: 8 }}>
        <button onClick={onUpload} style={{ width: '100%', padding: '7px 12px', background: 'transparent', border: '0.5px solid var(--border2)', borderRadius: 8, fontSize: 12, color: 'var(--text2)', display: 'flex', alignItems: 'center', gap: 6 }}>
          ↑ Import file
        </button>
      </div>
    </aside>
  )
}

function SectionLabel({ label }: { label: string }) {
  return (
    <div style={{ padding: '10px 14px 4px', fontSize: 11, fontWeight: 500, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
      {label}
    </div>
  )
}

function DocItem({ doc, active, onClick, badge }: { doc: Document; active: boolean; onClick: () => void; badge: string | null }) {
  return (
    <button onClick={onClick} style={{
      display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', cursor: 'pointer',
      borderRadius: 6, margin: '1px 6px', fontSize: 13, width: 'calc(100% - 12px)',
      background: active ? 'var(--accent-bg)' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--text2)',
      border: 'none', textAlign: 'left',
    }}>
      <span style={{ fontSize: 14, flexShrink: 0 }}>📄</span>
      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.title}</span>
      {badge && (
        <span style={{ fontSize: 10, padding: '2px 5px', borderRadius: 4, background: 'var(--accent-bg)', color: 'var(--accent)', flexShrink: 0, whiteSpace: 'nowrap' }}>
          {badge}
        </span>
      )}
    </button>
  )
}
