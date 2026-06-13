import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseKey)

export type User = {
  id: string
  name: string
  email: string
}

export type Document = {
  id: string
  title: string
  content: string
  owner_id: string
  created_at: string
  updated_at: string
  owner?: User
  shared_with?: User[]
}

export type Share = {
  id: string
  document_id: string
  user_id: string
}
