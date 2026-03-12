import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { z } from 'zod'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Categoria } from '@/app/generated/prisma/client'
import { rateLimit } from '@/lib/rateLimit'
import { logger } from '@/lib/logger'

const CATEGORIAS_VALIDAS = ['MUSICA','GASTRONOMIA','CULTURA','MERCADILLOS','OCIO_NOCTURNO','DEPORTES','FAMILIA','OTROS'] as const

const EventoSchema = z.object({
  titulo:      z.string().min(3).max(200).trim(),
  descripcion: z.string().min(10).max(1000).trim(),
  precio:      z.string().min(1).max(50).trim(),
  hora:        z.string().regex(/^\d{2}:\d{2}$/, 'Formato HH:MM'),
  fecha:       z.string().refine(v => !isNaN(Date.parse(v)), 'Fecha inválida'),
  puebloId:    z.number().int().positive(),
  categoria:   z.enum(CATEGORIAS_VALIDAS),
  foto:        z.string().url().optional().or(z.literal('')),
  llegar:      z.string().url().optional().or(z.literal('')),
  isPremium:   z.boolean().optional().default(false),
})

export async function GET(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? req.headers.get('x-real-ip') ?? '127.0.0.1'
  const { allowed, remaining } = rateLimit(ip)
  if (!allowed) {
    return NextResponse.json({ error: 'Demasiadas peticiones. Espera un momento.' }, {
      status: 429,
      headers: { 'Retry-After': '60', 'X-RateLimit-Remaining': '0' },
    })
  }

  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const puebloId = searchParams.get('puebloId')
  const categorias = searchParams.getAll('categoria') as Categoria[]
  const fechaStart = searchParams.get('fechaStart')
  const fechaEnd = searchParams.get('fechaEnd')
  const isPremium = (session.user as any).premium as boolean
  const isAdmin = (session.user as any).role === 'ADMIN'

  const where: any = {}
  if (puebloId) where.puebloId = Number(puebloId)
  if (categorias.length > 0) where.categoria = { in: categorias }
  if (!isPremium && !isAdmin) where.isPremium = false
  if (fechaStart && fechaEnd) where.fecha = { gte: new Date(fechaStart), lte: new Date(fechaEnd) }

  const eventos = await prisma.evento.findMany({
    where,
    include: { pueblo: true },
    orderBy: { fecha: 'asc' },
  })

  return NextResponse.json(eventos)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    logger.warn('eventos.post.unauthorized', { user: session?.user?.name ?? 'anonymous' })
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  let body: unknown
  try { body = await req.json() } catch {
    return NextResponse.json({ error: 'Body inválido.' }, { status: 400 })
  }

  const result = EventoSchema.safeParse(body)
  if (!result.success) {
    const mensaje = result.error.errors[0]?.message ?? 'Datos inválidos.'
    logger.warn('eventos.post.validation_failed', { error: mensaje, user: session.user?.name })
    return NextResponse.json({ error: mensaje }, { status: 400 })
  }

  const { titulo, foto, descripcion, precio, hora, fecha, puebloId, categoria, llegar, isPremium } = result.data

  const evento = await prisma.evento.create({
    data: {
      titulo, descripcion, precio, hora,
      fecha:     new Date(fecha),
      puebloId,
      categoria: categoria as Categoria,
      foto:      foto || null,
      llegar:    llegar || null,
      isPremium: isPremium ?? false,
    },
  })

  logger.info('eventos.post.created', { id: evento.id, titulo, user: session.user?.name })
  return NextResponse.json(evento, { status: 201 })
}
