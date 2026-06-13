import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// GET /api/documents/[id]
export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const { data, error } = await supabase
    .from('documents')
    .select('*, owner:users!owner_id(id,name,email)')
    .eq('id', params.id)
    .single()

  if (error || !data) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Fetch who it's shared with
  const { data: shares } = await supabase
    .from('shares')
    .select('user:users!user_id(id,name,email)')
    .eq('document_id', params.id)

  return NextResponse.json({
    ...data,
    shared_with: (shares || []).map((s: any) => s.user)
  })
}

// PATCH /api/documents/[id] — update title and/or content
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json()
  const updates: Record<string, any> = { updated_at: new Date().toISOString() }
  if (body.title !== undefined) updates.title = body.title
  if (body.content !== undefined) updates.content = body.content

  const { data, error } = await supabase
    .from('documents')
    .update(updates)
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// DELETE /api/documents/[id]
export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const { error } = await supabase.from('documents').delete().eq('id', params.id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
