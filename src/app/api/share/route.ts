import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// POST /api/share — grant access { document_id, user_id }
export async function POST(req: NextRequest) {
  const { document_id, user_id } = await req.json()
  if (!document_id || !user_id) {
    return NextResponse.json({ error: 'document_id and user_id required' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('shares')
    .upsert({ document_id, user_id }, { onConflict: 'document_id,user_id' })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}

// DELETE /api/share — revoke access { document_id, user_id }
export async function DELETE(req: NextRequest) {
  const { document_id, user_id } = await req.json()
  const { error } = await supabase
    .from('shares')
    .delete()
    .eq('document_id', document_id)
    .eq('user_id', user_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
