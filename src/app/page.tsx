'use client'
import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/lib/auth'
import { Document } from '@/lib/supabase'
import Sidebar from '@/components/Sidebar'
import EditorPane from '@/components/EditorPane'
import UserSwitcher from '@/components/UserSwitcher'
import UploadModal from '@/components/UploadModal'

export default function Home() {
  const { currentUser, loading, loadError } = useAuth()
  const [ownedDocs, setOwnedDocs] = useState<Document[]>([])
  const [sharedDocs, setSharedDocs] = useState<Document[]>([])
  const [activeDocId, setActiveDocId] = useState<string | null>(null)
  const [showUpload, setShowUpload] = useState(false)
  const [fetchLoading, setFetchLoading] = useState(false)

  const fetchDocs = useCallback(async () => {
    if (!currentUser) return
    setFetchLoading(true)
    const res = await fetch(`/api/documents?userId=${currentUser.id}`)
    if (res.ok) {
      const data = await res.json()
      setOwnedDocs(data.owned)
      setSharedDocs(data.shared)
    }
    setFetchLoading(false)
  }, [currentUser])

  useEffect(() => {
    fetchDocs()
    setActiveDocId(null)
  }, [currentUser, fetchDocs])

  async function handleNewDoc() {
    if (!currentUser) return
    const res = await fetch('/api/documents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner_id: currentUser.id }),
    })
    if (res.ok) {
      const doc = await res.json()
      setOwnedDocs(prev => [doc, ...prev])
      setActiveDocId(doc.id)
    }
  }

  async function handleDelete(id: string) {
    await fetch(`/api/documents/${id}`, { method: 'DELETE' })
    setOwnedDocs(prev => prev.filter(d => d.id !== id))
    if (activeDocId === id) setActiveDocId(null)
  }

  function handleImported(doc: Document) {
    setOwnedDocs(prev => [doc, ...prev])
    setActiveDocId(doc.id)
    setShowUpload(false)
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text3)', fontSize: 14 }}>
      Loading…
    </div>
  )

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Top bar */}
      <header style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px', background: 'var(--bg)', borderBottom: '0.5px solid var(--border)', flexShrink: 0 }}>
        <span style={{ fontWeight: 600, fontSize: 16, color: 'var(--accent)', letterSpacing: '-0.3px' }}>Docslite</span>
        <div style={{ flex: 1 }} />
        <UserSwitcher />
      </header>

      {loadError && (
        <div style={{ padding: '10px 16px', background: '#FEF3F2', borderBottom: '0.5px solid #FECDCA', color: '#912018', fontSize: 13 }}>
          <strong>Database not ready:</strong> {loadError}
        </div>
      )}

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar
          ownedDocs={ownedDocs}
          sharedDocs={sharedDocs}
          activeDocId={activeDocId}
          onSelect={setActiveDocId}
          onNew={handleNewDoc}
          onUpload={() => setShowUpload(true)}
          loading={fetchLoading}
        />
        <EditorPane
          docId={activeDocId}
          currentUserId={currentUser?.id || ''}
          onDelete={handleDelete}
          onRefresh={fetchDocs}
        />
      </div>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onImported={handleImported}
        />
      )}
    </div>
  )
}
