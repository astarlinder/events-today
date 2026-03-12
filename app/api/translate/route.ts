import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function POST(req: NextRequest) {
  // Require auth to prevent anonymous abuse
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { text, target } = body

  if (!text || typeof text !== 'string' || !['en', 'de'].includes(target)) {
    return NextResponse.json({ error: 'Invalid params' }, { status: 400 })
  }

  // MyMemory limit is ~5000 chars per request (anonymous)
  const truncated = text.slice(0, 4900)

  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(truncated)}&langpair=es|${target}`

  const res = await fetch(url, { next: { revalidate: 86400 } }) // cache 24h per text
  if (!res.ok) return NextResponse.json({ error: 'Translation API error' }, { status: 502 })

  const data = await res.json()

  if (data.responseStatus !== 200) {
    return NextResponse.json({ error: 'Translation failed' }, { status: 502 })
  }

  return NextResponse.json({ translatedText: data.responseData.translatedText })
}
