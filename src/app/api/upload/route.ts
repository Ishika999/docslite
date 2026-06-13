import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// POST /api/upload — multipart form: file + owner_id
export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const file = formData.get('file') as File | null
  const owner_id = formData.get('owner_id') as string | null

  if (!file || !owner_id) {
    return NextResponse.json({ error: 'file and owner_id required' }, { status: 400 })
  }

  const name = file.name.toLowerCase()
  const SUPPORTED = ['.txt', '.md', '.docx']
  const ext = name.match(/\.[^.]+$/)?.[0]

  if (!ext || !SUPPORTED.includes(ext)) {
    return NextResponse.json(
      { error: `Unsupported file type. Supported: ${SUPPORTED.join(', ')}` },
      { status: 422 }
    )
  }

  let htmlContent = ''
  const title = file.name.replace(/\.[^.]+$/, '')

  if (ext === '.docx') {
    // Convert docx → html using mammoth
    const mammoth = await import('mammoth')
    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await mammoth.convertToHtml({ buffer })
    htmlContent = result.value
  } else {
    // .txt and .md: basic markdown-style conversion
    const text = await file.text()
    htmlContent = text
      .split('\n')
      .map(line => {
        if (line.startsWith('### ')) return `<h3>${line.slice(4)}</h3>`
        if (line.startsWith('## ')) return `<h2>${line.slice(3)}</h2>`
        if (line.startsWith('# ')) return `<h1>${line.slice(2)}</h1>`
        if (line.startsWith('- ') || line.startsWith('* ')) return `<li>${line.slice(2)}</li>`
        if (line.trim() === '') return ''
        return `<p>${line}</p>`
      })
      .join('')
  }

  const { data, error } = await supabase
    .from('documents')
    .insert({ title, content: htmlContent, owner_id })
    .select('*, owner:users!owner_id(id,name,email)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
