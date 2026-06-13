'use client'
import { useEffect, useState, useRef, useCallback } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import { Document } from '@/lib/supabase'
import ShareModal from './ShareModal'

type Props = {
  docId: string | null
  currentUserId: string
  onDelete: (id: string) => void
  onRefresh: () => void
}

export default function EditorPane({ docId, currentUserId, onDelete, onRefresh }: Props) {
  const [doc, setDoc] = useState<Document | null>(null)
  const [loading, setLoading] = useState(false)
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved')
  const [showShare, setShowShare] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
    ],
    content: '',
    editorProps: {
      attributes: { 'data-placeholder': 'Start writing…' },
    },
    onUpdate: ({ editor }) => {
      if (!doc) return
      const html = editor.getHTML()
      setSaveStatus('unsaved')
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        saveContent(html)
      }, 800)
    },
  })

  const saveContent = useCallback(async (content: string) => {
    if (!doc) return
    setSaveStatus('saving')
    await fetch(`/api/documents/${doc.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })
    setSaveStatus('saved')
  }, [doc])

  useEffect(() => {
    if (!docId) { setDoc(null); editor?.commands.setContent(''); return }
    setLoading(true)
    fetch(`/api/documents/${docId}`)
      .then(r => r.json())
      .then(data => {
        setDoc(data)
        editor?.commands.setContent(data.content || '')
        setSaveStatus('saved')
        setLoading(false)
      })
  }, [docId, editor])

  async function handleTitleChange(title: string) {
    if (!doc) return
    setDoc(prev => prev ? { ...prev, title } : null)
    await fetch(`/api/documents/${doc.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title }),
    })
    onRefresh()
  }

  if (!docId) return (
    <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: 'var(--text3)' }}>
      <div style={{ fontSize: 40 }}>📝</div>
      <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--text2)' }}>No document selected</div>
      <div style={{ fontSize: 13 }}>Pick one from the sidebar or create a new one</div>
    </main>
  )

  if (loading) return <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)', fontSize: 14 }}>Loading…</main>

  const isOwner = doc?.owner_id === currentUserId

  return (
    <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
      {/* Doc header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'var(--bg)', borderBottom: '0.5px solid var(--border)' }}>
        <input
          ref={titleRef}
          defaultValue={doc?.title}
          key={doc?.id}
          readOnly={!isOwner}
          onBlur={e => handleTitleChange(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }}
          style={{ flex: 1, fontSize: 16, fontWeight: 500, border: 'none', background: 'transparent', outline: 'none', color: 'var(--text)', minWidth: 0 }}
        />
        <span style={{ fontSize: 11, color: 'var(--text3)', whiteSpace: 'nowrap' }}>
          {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'unsaved' ? 'Unsaved' : 'Saved'}
        </span>
        {isOwner && (
          <button onClick={() => setShowShare(true)} style={{ padding: '5px 12px', border: '0.5px solid var(--border2)', borderRadius: 7, fontSize: 13, background: 'var(--bg)', color: 'var(--text2)' }}>
            Share
          </button>
        )}
      </div>

      {/* Toolbar */}
      {isOwner && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: '5px 14px', background: 'var(--bg)', borderBottom: '0.5px solid var(--border)', flexWrap: 'wrap' }}>
          <select onChange={e => {
            if (e.target.value === 'p') editor?.chain().focus().setParagraph().run()
            else editor?.chain().focus().toggleHeading({ level: parseInt(e.target.value) as 1|2|3 }).run()
          }} style={{ border: '0.5px solid var(--border2)', borderRadius: 5, padding: '3px 6px', fontSize: 12, background: 'var(--bg)', color: 'var(--text)', marginRight: 4 }}>
            <option value="p">Normal</option>
            <option value="1">Heading 1</option>
            <option value="2">Heading 2</option>
            <option value="3">Heading 3</option>
          </select>
          <Sep />
          <TBtn label="B" title="Bold" active={editor?.isActive('bold')} onClick={() => editor?.chain().focus().toggleBold().run()} style={{ fontWeight: 700 }} />
          <TBtn label="I" title="Italic" active={editor?.isActive('italic')} onClick={() => editor?.chain().focus().toggleItalic().run()} style={{ fontStyle: 'italic' }} />
          <TBtn label="U" title="Underline" active={editor?.isActive('underline')} onClick={() => editor?.chain().focus().toggleUnderline().run()} style={{ textDecoration: 'underline' }} />
          <Sep />
          <TBtn label="≡" title="Bullet list" active={editor?.isActive('bulletList')} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
          <TBtn label="1." title="Numbered list" active={editor?.isActive('orderedList')} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
          <Sep />
          <TBtn label="↶" title="Undo" onClick={() => editor?.chain().focus().undo().run()} />
          <TBtn label="↷" title="Redo" onClick={() => editor?.chain().focus().redo().run()} />
        </div>
      )}

      {/* Editor */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 40px', background: 'var(--bg3)', display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'var(--bg)', maxWidth: 700, width: '100%', borderRadius: 10, border: '0.5px solid var(--border)', padding: '40px 52px', minHeight: 400 }}>
          <EditorContent editor={editor} />
        </div>
      </div>

      {/* Footer */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 20px', background: 'var(--bg)', borderTop: '0.5px solid var(--border)', fontSize: 12, color: 'var(--text3)' }}>
        <span>{isOwner ? 'Owner' : 'Viewer (read only)'}</span>
        <div style={{ flex: 1 }} />
        {isOwner && (
          <button onClick={() => { if (confirm('Delete this document?')) onDelete(doc!.id) }}
            style={{ padding: '4px 10px', border: '0.5px solid var(--border2)', borderRadius: 6, fontSize: 12, color: 'var(--danger)', background: 'transparent' }}>
            Delete
          </button>
        )}
        <button onClick={exportDoc}
          style={{ padding: '4px 10px', border: '0.5px solid var(--border2)', borderRadius: 6, fontSize: 12, background: 'transparent', color: 'var(--text2)' }}>
          Export HTML
        </button>
      </div>

      {showShare && doc && (
        <ShareModal doc={doc} currentUserId={currentUserId} onClose={() => { setShowShare(false); onRefresh() }} />
      )}
    </main>
  )

  function exportDoc() {
    if (!doc) return
    const html = `<!DOCTYPE html><html><head><title>${doc.title}</title></head><body style="max-width:700px;margin:40px auto;font-family:sans-serif;line-height:1.7">${editor?.getHTML()}</body></html>`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
    a.download = doc.title.replace(/[^a-z0-9]/gi, '_') + '.html'
    a.click()
  }
}

function TBtn({ label, title, active, onClick, style }: { label: string; title: string; active?: boolean; onClick: () => void; style?: React.CSSProperties }) {
  return (
    <button title={title} onClick={onClick} style={{
      padding: '4px 8px', border: 'none', borderRadius: 4, fontSize: 13,
      background: active ? 'var(--accent-bg)' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--text2)', cursor: 'pointer', ...style
    }}>
      {label}
    </button>
  )
}

function Sep() {
  return <div style={{ width: 0.5, height: 18, background: 'var(--border2)', margin: '0 4px' }} />
}
