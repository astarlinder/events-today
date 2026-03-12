import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { logger } from '@/lib/logger'

const RegisterSchema = z.object({
  dni:       z.string().min(9).max(20).regex(/^[A-Z0-9]+$/i, 'DNI inválido'),
  nombre:    z.string().min(3).max(50).trim(),
  apellidos: z.string().min(3).max(100).trim(),
  email:     z.string().email('Email inválido'),
  password:  z.string().min(6).max(100),
})

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Body inválido.' }, { status: 400 })
  }

  const result = RegisterSchema.safeParse(body)
  if (!result.success) {
    const mensaje = result.error.errors[0]?.message ?? 'Datos inválidos.'
    logger.warn('register.validation_failed', { error: mensaje })
    return NextResponse.json({ error: mensaje }, { status: 400 })
  }

  const { dni, nombre, apellidos, email, password } = result.data

  const existing = await prisma.usuario.findFirst({
    where: { OR: [{ nombre }, { email }, { dni }] },
  })
  if (existing) {
    logger.warn('register.duplicate', { nombre, email })
    return NextResponse.json({ error: 'El nombre, email o DNI ya está en uso.' }, { status: 409 })
  }

  const hashed = await bcrypt.hash(password, 12)
  await prisma.usuario.create({
    data: { dni, nombre, apellidos, email, password: hashed },
  })

  logger.info('register.success', { nombre, email })
  return NextResponse.json({ ok: true }, { status: 201 })
}
