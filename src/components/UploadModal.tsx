'use client'
import { useState, useRef } from 'react'
import { useAuth } from '@/lib/auth'
import { Document } from '@/lib/supabase'

type Props = {
  onClose: () => void
  onImported: (doc: Document) => void
}

export default function UploadModal({ onClose, onImported }: Props) {
  const { currentUser } = useAuth()
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(file: File) {
    setError('')
    if (!currentUser) {
      setError('No user loaded. Run schema.sql in Supabase SQL Editor, then refresh the page.')
      return
    }
    setLoading(true)
    const form = new FormData()
    form.append('file', file)
    form.append('owner_id', currentUser.id)
    const res = await fetch('/api/upload', { method: 'POST', body: form })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { setError(data.error || 'Upload failed'); return }
    onImported(data)
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 24, width: '100%', maxWidth: 380, border: '0.5px solid var(--border)' }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Import file</h2>
        <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>Supported: .txt, .md, .docx</p>

        <div
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `1.5px dashed ${dragging ? 'var(--accent)' : 'var(--border2)'}`,
            borderRadius: 8, padding: 28, textAlign: 'center',
            cursor: 'pointer', color: dragging ? 'var(--accent)' : 'var(--text3)', fontSize: 13,
            background: dragging ? 'var(--accent-bg)' : 'transparent', marginBottom: 12
          }}
        >
          {loading ? 'Importing…' : '↑  Click to browse or drag a file here'}
        </div>

        <input ref={inputRef} type="file" accept=".txt,.md,.docx" style={{ display: 'none' }}
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />

        {error && <p style={{ fontSize: 12, color: 'var(--danger)', marginBottom: 10 }}>{error}</p>}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '7px 16px', border: '0.5px solid var(--border2)', borderRadius: 8, fontSize: 13, background: 'var(--bg)', color: 'var(--text2)', cursor: 'pointer' }}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
