'use client'
import { useEffect, useState } from 'react'
import { supabase, User, Document } from '@/lib/supabase'

type Props = {
  doc: Document
  currentUserId: string
  onClose: () => void
}

export default function ShareModal({ doc, currentUserId, onClose }: Props) {
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [sharedWith, setSharedWith] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [usersRes, sharesRes] = await Promise.all([
        supabase.from('users').select('*').neq('id', doc.owner_id),
        supabase.from('shares').select('user_id').eq('document_id', doc.id)
      ])
      setAllUsers(usersRes.data || [])
      setSharedWith((sharesRes.data || []).map((s: any) => s.user_id))
      setLoading(false)
    }
    load()
  }, [doc])

  async function toggle(userId: string) {
    const has = sharedWith.includes(userId)
    if (has) {
      await fetch('/api/share', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ document_id: doc.id, user_id: userId }),
      })
      setSharedWith(prev => prev.filter(id => id !== userId))
    } else {
      await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ document_id: doc.id, user_id: userId }),
      })
      setSharedWith(prev => [...prev, userId])
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div style={{ background: 'var(--bg)', borderRadius: 12, padding: 24, width: '100%', maxWidth: 380, border: '0.5px solid var(--border)' }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>Share document</h2>
        <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>"{doc.title}"</p>

        {loading ? (
          <p style={{ fontSize: 13, color: 'var(--text3)' }}>Loading…</p>
        ) : (
          <div>
            {allUsers.map(user => {
              const has = sharedWith.includes(user.id)
              return (
                <div key={user.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: '0.5px solid var(--border)' }}>
                  <Avatar name={user.name} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14 }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text3)' }}>{user.email}</div>
                  </div>
                  <button onClick={() => toggle(user.id)} style={{
                    padding: '4px 12px', borderRadius: 6, fontSize: 12, border: '0.5px solid var(--border2)',
                    background: has ? 'var(--danger-bg)' : 'var(--accent-bg)',
                    color: has ? 'var(--danger)' : 'var(--accent)', cursor: 'pointer'
                  }}>
                    {has ? 'Remove' : 'Add'}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button onClick={onClose} style={{ padding: '7px 16px', border: '0.5px solid var(--border2)', borderRadius: 8, fontSize: 13, background: 'var(--bg)', color: 'var(--text2)', cursor: 'pointer' }}>
            Done
          </button>
        </div>
      </div>
    </div>
  )
}

function Avatar({ name }: { name: string }) {
  const colors = ['#EEEDFE:#534AB7', '#E1F5EE:#0F6E56', '#FAECE7:#993C1D', '#E6F1FB:#185FA5']
  const idx = name.charCodeAt(0) % colors.length
  const [bg, fg] = colors[idx].split(':')
  return (
    <div style={{ width: 30, height: 30, borderRadius: '50%', background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 500, flexShrink: 0 }}>
      {name[0]}
    </div>
  )
}
