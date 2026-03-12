import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const pueblos = await prisma.pueblo.findMany({ orderBy: { nombre: 'asc' } })
  return NextResponse.json(pueblos)
}
