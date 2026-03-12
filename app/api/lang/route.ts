import { NextResponse, type NextRequest } from 'next/server'

const VALID = ['es', 'en', 'de']

export async function POST(req: NextRequest) {
  const { locale } = await req.json()
  if (!VALID.includes(locale)) {
    return NextResponse.json({ error: 'Idioma no válido' }, { status: 400 })
  }

  const res = NextResponse.json({ ok: true })
  res.cookies.set('locale', locale, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365, // 1 año
    sameSite: 'lax',
    httpOnly: false, // necesita ser legible en cliente para el switcher
  })
  return res
}
