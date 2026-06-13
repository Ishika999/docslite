import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/documents?userId=xxx  — returns owned + shared docs
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId')
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 })

  // Docs the user owns
  const { data: owned, error: e1 } = await supabase
    .from('documents')
    .select('*, owner:users!owner_id(id,name,email)')
    .eq('owner_id', userId)
    .order('updated_at', { ascending: false })

  // Docs shared with user
  const { data: shareRows, error: e2 } = await supabase
    .from('shares')
    .select('document_id')
    .eq('user_id', userId)

  let shared: any[] = []
  if (shareRows && shareRows.length > 0) {
    const ids = shareRows.map((s: any) => s.document_id)
    const { data } = await supabase
      .from('documents')
      .select('*, owner:users!owner_id(id,name,email)')
      .in('id', ids)
      .order('updated_at', { ascending: false })
    shared = data || []
  }

  if (e1 || e2) return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })

  return NextResponse.json({ owned: owned || [], shared })
}

// POST /api/documents — create new document
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { title, content, owner_id } = body

  if (!owner_id) return NextResponse.json({ error: 'owner_id required' }, { status: 400 })

  const { data, error } = await supabase
    .from('documents')
    .insert({ title: title || 'Untitled document', content: content || '', owner_id })
    .select('*, owner:users!owner_id(id,name,email)')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}
