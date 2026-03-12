import { NextResponse, type NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

// ── Rate limiter (Edge-compatible, in-memory por instancia) ──────────────────
const store = new Map<string, { count: number; resetAt: number }>()

function checkRate(ip: string, max: number, windowMs: number): boolean {
  const now = Date.now()
  const entry = store.get(ip)
  if (!entry || now > entry.resetAt) {
    store.set(ip, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (entry.count >= max) return false
  entry.count++
  return true
}

function rateLimitResponse(retryAfter: number) {
  return new NextResponse(
    JSON.stringify({ error: `Demasiados intentos. Espera ${retryAfter / 60} minutos.` }),
    { status: 429, headers: { 'Content-Type': 'application/json', 'Retry-After': String(retryAfter) } }
  )
}

// ── Middleware principal ─────────────────────────────────────────────────────
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? req.headers.get('x-real-ip') ?? '127.0.0.1'

  // 1. Rate limit en login — max 10 intentos cada 15 min
  if (pathname.startsWith('/api/auth/callback')) {
    if (!checkRate(`login:${ip}`, 10, 15 * 60_000)) {
      return rateLimitResponse(900)
    }
  }

  // 2. Rate limit en registro — max 5 registros cada 60 min
  if (pathname === '/api/register') {
    if (!checkRate(`register:${ip}`, 5, 60 * 60_000)) {
      return rateLimitResponse(3600)
    }
  }

  // 3. Protección de rutas — requiere sesión válida
  const protectedPaths = ['/busqueda', '/premium', '/admin']
  const isProtected = protectedPaths.some(p => pathname.startsWith(p))

  if (isProtected) {
    const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET })
    if (!token) {
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('callbackUrl', req.url)
      return NextResponse.redirect(loginUrl)
    }

    // Solo ADMIN puede acceder a /admin
    if (pathname.startsWith('/admin') && token.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/busqueda', req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/busqueda',
    '/premium',
    '/admin/:path*',
    '/api/auth/callback/:path*',
    '/api/register',
  ],
}
