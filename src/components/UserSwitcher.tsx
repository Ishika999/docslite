'use client'
import { useState } from 'react'
import { useAuth } from '@/lib/auth'

export default function UserSwitcher() {
  const { currentUser, allUsers, switchUser } = useAuth()
  const [open, setOpen] = useState(false)

  if (!currentUser) return null

  return (
    <div style={{ position: 'relative' }}>
      <button onClick={() => setOpen(o => !o)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '4px 10px', border: '0.5px solid var(--border2)', borderRadius: 8, background: 'var(--bg2)', cursor: 'pointer', fontSize: 13, color: 'var(--text2)' }}>
        <Avatar name={currentUser.name} size={22} />
        <span>{currentUser.name}</span>
        <span style={{ fontSize: 10 }}>▾</span>
      </button>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 99 }} onClick={() => setOpen(false)} />
          <div style={{ position: 'absolute', top: '110%', right: 0, background: 'var(--bg)', border: '0.5px solid var(--border)', borderRadius: 10, padding: 8, minWidth: 200, zIndex: 100, boxShadow: '0 4px 20px rgba(0,0,0,0.12)' }}>
            <p style={{ fontSize: 11, color: 'var(--text3)', padding: '4px 8px 8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Switch user</p>
            {allUsers.map(u => (
              <button key={u.id} onClick={() => { switchUser(u.id); setOpen(false) }} style={{
                display: 'flex', alignItems: 'center', gap: 9, width: '100%', padding: '7px 8px', borderRadius: 7,
                background: u.id === currentUser.id ? 'var(--accent-bg)' : 'transparent',
                color: u.id === currentUser.id ? 'var(--accent)' : 'var(--text)',
                border: 'none', cursor: 'pointer', fontSize: 13, textAlign: 'left'
              }}>
                <Avatar name={u.name} size={26} />
                <span style={{ flex: 1 }}>{u.name}</span>
                {u.id === currentUser.id && <span style={{ fontSize: 11, color: 'var(--text3)' }}>current</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function Avatar({ name, size }: { name: string; size: number }) {
  const colors = ['#EEEDFE:#534AB7', '#E1F5EE:#0F6E56', '#FAECE7:#993C1D', '#E6F1FB:#185FA5']
  const idx = name.charCodeAt(0) % colors.length
  const [bg, fg] = colors[idx].split(':')
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.45, fontWeight: 500, flexShrink: 0 }}>
      {name[0]}
    </div>
  )
}
