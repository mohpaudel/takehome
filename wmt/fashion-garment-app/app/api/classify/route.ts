import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { parseClassification } from '@/lib/classification'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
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

  const formData = await request.formData()
  const file = formData.get('image') as File
  if (!file || file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Invalid file' }, { status: 400 })
  }

  const bytes = await file.arrayBuffer()
  const base64 = Buffer.from(bytes).toString('base64')

  const response = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: 'Analyze this fashion/garment photo. Output ONLY JSON: {"description": "rich natural lang desc", "metadata": {"garment_type": "dress", "style": "bohemian", "material": "cotton", "color_palette": ["terracotta", "cream"], "pattern": "floral", "season": "summer", "occasion": "casual", "consumer_profile": "young professional", "trend_notes": "streetwear fusion", "location_context": {"continent": "Asia", "country": "India", "city": "Mumbai"}}}'
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:${file.type};base64,${base64}`,
            },
          },
        ],
      },
    ],
  })

  const content = response.choices?.[0]?.message?.content
  if (!content) {
    return NextResponse.json({ error: 'No response' }, { status: 500 })
  }

  let classification
  try {
    classification = parseClassification(content)
  } catch (error) {
    return NextResponse.json({ error: 'Invalid classification data' }, { status: 500 })
  }

  const { data: uploadData, error: uploadError } = await supabase.storage.from('images').upload(`${user.id}/${Date.now()}-${file.name}`, file)
  if (uploadError || !uploadData?.path) {
    return NextResponse.json({ error: uploadError?.message ?? 'Upload failure' }, { status: 500 })
  }

  const fileUrl = supabase.storage.from('images').getPublicUrl(uploadData.path).data.publicUrl

  const { data: imageData, error: dbError } = await supabase.from('images').insert({
    user_id: user.id,
    file_url: fileUrl,
    ai_description: classification.description,
    ai_metadata: classification.metadata,
  }).select().single()

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 })
  }

  return NextResponse.json(imageData)
}
