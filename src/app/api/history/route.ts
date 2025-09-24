import { NextResponse } from 'next/server'
import { createSupabaseRoute } from '@/lib/supabaseServer'
import type { Database } from '@/lib/types'

export async function POST(req: Request) {
  const supabase = createSupabaseRoute()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { document_id, diff } = await req.json()
  const payload: Database['public']['Tables']['history']['Insert'] = { document_id, user_id: user.id, diff }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any).from('history').insert(payload).select('*').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ history: data })
}
