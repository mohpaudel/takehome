import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          cookieStore.set(name, value, options)
        },
        remove(name: string, options: any) {
          cookieStore.set(name, '', options)
        },
      },
    }
  )

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const query = searchParams.get('q') || ''
  const type = searchParams.get('type')
  const style = searchParams.get('style')
  const city = searchParams.get('city')
  const limit = parseInt(searchParams.get('limit') || '20')
  const offset = parseInt(searchParams.get('offset') || '0')

  let dbQuery = supabase.from('images').select('*').eq('user_id', user.id).range(offset, offset + limit - 1)

  if (query) {
    dbQuery = dbQuery.textSearch('search_idx', query)
  }
  if (type) {
    dbQuery = dbQuery.eq('ai_metadata->>garment_type', type)
  }
  if (style) {
    dbQuery = dbQuery.eq('ai_metadata->>style', style)
  }
  if (city) {
    dbQuery = dbQuery.eq('ai_metadata->location_context->>city', city)
  }

  const { data, error } = await dbQuery
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json(data)
}