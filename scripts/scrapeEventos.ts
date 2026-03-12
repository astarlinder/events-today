import * as dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })

import puppeteer from 'puppeteer'
import { PrismaClient } from '../app/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import type { Categoria } from '../app/generated/prisma/client'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

const URL_EVENTBRITE = 'https://www.eventbrite.es/d/spain--palma-de-mallorca/events--this-month/'

const CATEGORY_MAP: { keywords: string[]; categoria: Categoria }[] = [
  { keywords: ['música', 'music', 'concierto', 'concert', 'jazz', 'rock', 'flamenco', 'live', 'band', 'orquesta', 'opera', 'acústico', 'acoustic'], categoria: 'MUSICA' },
  { keywords: ['gastronomía', 'gastro', 'food', 'drink', 'restaurante', 'cocina', 'cata', 'vino', 'wine', 'cocktail', 'tasting', 'brunch', 'cena', 'dinner', 'chef', 'degustación', 'gourmet'], categoria: 'GASTRONOMIA' },
  { keywords: ['cultura', 'tradición', 'tradicional', 'patronal', 'sant', 'teatro', 'theatre', 'museum', 'historia', 'history', 'feria', 'fira', 'verbena', 'exposición', 'exhibition', 'arte', 'art'], categoria: 'CULTURA' },
  { keywords: ['mercadillo', 'mercado', 'market', 'rastro', 'craft', 'artesano', 'artesanía', 'handmade', 'flea'], categoria: 'MERCADILLOS' },
  { keywords: ['fiesta', 'party', 'nightlife', 'club', 'disco', 'dj', 'baile', 'dance', 'salsa', 'tango', 'rave', 'beach club', 'copas', 'nocturno'], categoria: 'OCIO_NOCTURNO' },
  { keywords: ['deporte', 'sport', 'cycling', 'ciclismo', 'senderismo', 'hiking', 'running', 'carrera', 'race', 'yoga', 'regata', 'sail', 'vela', 'torneo', 'tournament', 'paddle', 'surf'], categoria: 'DEPORTES' },
  { keywords: ['familia', 'family', 'niños', 'kids', 'infantil', 'children', 'cuentacuentos', 'magia', 'magic', 'títeres', 'puppet', 'parque'], categoria: 'FAMILIA' },
]

function mapCategoria(texto: string): Categoria {
  const lower = texto.toLowerCase()
  for (const { keywords, categoria } of CATEGORY_MAP) {
    if (keywords.some(kw => lower.includes(kw))) return categoria
  }
  return 'OTROS'
}

async function main() {
  console.log('=== Scraper Events Today — Eventbrite Palma (Puppeteer) ===\n')

  const palma = await prisma.pueblo.findFirst({ where: { nombre: 'Palma' } })
  if (!palma) {
    console.error('No se encontró "Palma" en la BD. Ejecuta el seed primero.')
    process.exit(1)
  }

  const browser = await puppeteer.launch({ headless: true })
  const page = await browser.newPage()

  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
  await page.setExtraHTTPHeaders({ 'Accept-Language': 'es-ES,es;q=0.9' })

  let allEvents: any[] = []

  for (let p = 1; p <= 3; p++) {
    const url = p === 1 ? URL_EVENTBRITE : `${URL_EVENTBRITE}?page=${p}`
    console.log(`  Abriendo página ${p}: ${url}`)

    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 })

      // Extraer __SERVER_DATA__ del contexto de la página
      const events = await page.evaluate(() => {
        const data = (window as any).__SERVER_DATA__
        return data?.search_data?.events?.results ?? []
      })

      console.log(`  Encontrados ${events.length} eventos`)
      allEvents.push(...events)

      if (events.length === 0) break
      await new Promise(r => setTimeout(r, 1500))
    } catch (e) {
      console.warn(`  Error en página ${p}: ${(e as Error).message}`)
      break
    }
  }

  await browser.close()

  console.log(`\nTotal eventos encontrados: ${allEvents.length}`)

  if (allEvents.length === 0) {
    console.log('Sin eventos. Revisa si Eventbrite cambió su estructura.')
    await prisma.$disconnect()
    return
  }

  let imported = 0
  let updated = 0
  let skipped = 0

  for (const ev of allEvents) {
    try {
      const titulo: string = ev.name ?? ''
      if (!titulo) { skipped++; continue }

      const startDate = ev.start_date ?? ev.start?.utc
      if (!startDate) { skipped++; continue }

      const fecha = new Date(startDate)
      if (isNaN(fecha.getTime())) { skipped++; continue }

      const llegar: string | null = ev.url ?? null
      if (!llegar) { skipped++; continue }

      const hora = fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false })

      const tags: string[] = [
        ...(ev.tags ?? []).map((t: any) => t.display_name ?? t.name ?? ''),
        ev.category?.name ?? '',
      ].filter(Boolean)

      const categoria = mapCategoria([titulo, ...tags].join(' '))
      const foto: string | null = ev.image?.url ?? ev.logo?.url ?? null
      const descripcion: string = (ev.summary ?? titulo).slice(0, 500)

      let precio = 'Gratis'
      if (!ev.is_free) {
        const min = ev.ticket_availability?.minimum_ticket_price?.display
        precio = min ?? 'Ver precio'
      }

      const data = { titulo, fecha, hora, categoria, foto, descripcion, precio, isPremium: false, puebloId: palma.id }

      const existing = await prisma.evento.findFirst({ where: { llegar } })
      if (existing) {
        await prisma.evento.update({ where: { id: existing.id }, data })
        console.log(`  ↻ ${titulo}`)
        updated++
      } else {
        await prisma.evento.create({ data: { ...data, llegar } })
        console.log(`  ✓ ${titulo}`)
        imported++
      }
    } catch (e) {
      console.error(`  ✗ ${(e as Error).message}`)
      skipped++
    }
  }

  // Eliminar eventos de Eventbrite que ya no existen en la fuente
  const urlsActuales = allEvents.map((ev: any) => ev.url).filter(Boolean)
  if (urlsActuales.length > 0) {
    const { count } = await prisma.evento.deleteMany({
      where: {
        llegar: { contains: 'eventbrite' },
        NOT: { llegar: { in: urlsActuales } },
      },
    })
    if (count > 0) console.log(`\nEliminados ${count} eventos que ya no están en Eventbrite`)
  }

  console.log(`\n=== Resultado ===`)
  console.log(`Nuevos:      ${imported}`)
  console.log(`Actualizados: ${updated}`)
  console.log(`Omitidos:    ${skipped}`)

  await prisma.$disconnect()
}

main().catch(async e => {
  console.error(e)
  await prisma.$disconnect()
  process.exit(1)
})
