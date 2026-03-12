import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/premium — activa premium en un usuario
// Solo accesible por ADMIN. El usuario objetivo se pasa en el body.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
  }

  const { nombre } = await req.json()
  if (!nombre || typeof nombre !== 'string') {
    return NextResponse.json({ error: 'Nombre de usuario requerido' }, { status: 400 })
  }

  const usuario = await prisma.usuario.findUnique({ where: { nombre } })
  if (!usuario) {
    return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 404 })
  }

  await prisma.usuario.update({
    where: { nombre },
    data: { premium: true },
  })

  return NextResponse.json({ ok: true })
}
