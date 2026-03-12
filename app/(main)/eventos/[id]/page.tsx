import type { Metadata } from 'next'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import NavBar from '@/components/NavBar'
import ShareButton from '@/components/ShareButton'
import { getTranslations, getLocale } from 'next-intl/server'
import TranslateableContent from '@/components/TranslateableContent'

const CAT_GRADIENTS: Record<string, string> = {
  MUSICA: 'from-violet-500 to-purple-700', GASTRONOMIA: 'from-orange-400 to-red-500',
  CULTURA: 'from-amber-400 to-yellow-600', MERCADILLOS: 'from-emerald-400 to-teal-600',
  OCIO_NOCTURNO: 'from-pink-500 to-rose-700', DEPORTES: 'from-sky-400 to-blue-600',
  FAMILIA: 'from-lime-400 to-green-600', OTROS: 'from-slate-400 to-slate-600',
}

const CAT_ICONS: Record<string, string> = {
  MUSICA: '🎵', GASTRONOMIA: '🍴', CULTURA: '🏛️', MERCADILLOS: '🛍️',
  OCIO_NOCTURNO: '🎉', DEPORTES: '🚴', FAMILIA: '👨‍👩‍👧', OTROS: '📅',
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const evento = await prisma.evento.findUnique({
    where: { id: Number(id) },
    include: { pueblo: true },
  })
  if (!evento) return { title: 'Evento no encontrado — Events Today' }

  const desc = evento.descripcion.slice(0, 155)
  const images = evento.foto ? [{ url: evento.foto }] : []

  return {
    title: `${evento.titulo} en ${evento.pueblo.nombre} — Events Today Mallorca`,
    description: desc,
    openGraph: {
      title: evento.titulo,
      description: desc,
      images,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: evento.titulo,
      description: desc,
      images: evento.foto ? [evento.foto] : [],
    },
  }
}

export default async function EventoDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const session = await getServerSession(authOptions)
  const locale = await getLocale()
  const t = await getTranslations('event_detail')
  const tCat = await getTranslations('categories')
  const tCommon = await getTranslations('common')

  const evento = await prisma.evento.findUnique({
    where: { id: Number(id) },
    include: { pueblo: true },
  })

  if (!evento) notFound()

  const isPremiumUser = (session?.user as any)?.premium as boolean
  const isLocked = evento.isPremium && !isPremiumUser

  const fecha = new Date(evento.fecha)
  const fechaStr = isNaN(fecha.getTime())
    ? tCommon('confirm_date')
    : fecha.toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' })

  const imgSrc = evento.foto
    ? evento.foto.startsWith('http') ? evento.foto : `/${evento.foto.replace(/\\/g, '/')}`
    : null

  const baseUrl = process.env.NEXTAUTH_URL ?? 'https://events-today.vercel.app'
  const shareUrl = `${baseUrl}/eventos/${evento.id}`

  const catLabel = `${CAT_ICONS[evento.categoria] ?? '📅'} ${tCat(evento.categoria as any) ?? evento.categoria}`

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Back */}
        <Link
          href="/busqueda"
          className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm mb-6 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </Link>

        {/* Hero image */}
        <div className={`relative h-[400px] rounded-2xl overflow-hidden mb-8 bg-gradient-to-br ${CAT_GRADIENTS[evento.categoria] ?? 'from-slate-400 to-slate-600'}`}>
          {imgSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imgSrc} alt={evento.titulo} className="w-full h-full object-cover" />
          )}
          {!imgSrc && (
            <div className="w-full h-full flex items-center justify-center text-8xl">
              {CAT_ICONS[evento.categoria] ?? '📅'}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Badges */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-start">
            <span className={`text-sm font-semibold px-3 py-1.5 rounded-full cat-${evento.categoria}`}>
              {catLabel}
            </span>
            {evento.isPremium && (
              <span className="bg-amber-400 text-amber-900 text-sm font-bold px-3 py-1.5 rounded-full">
                ⭐ {tCommon('premium_badge')}
              </span>
            )}
          </div>

          {/* Title */}
          <div className="absolute bottom-6 left-6 right-6">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight drop-shadow-lg">
              {evento.titulo}
            </h1>
          </div>
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Quick info bar */}
            <div className="flex flex-wrap gap-5 p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-2 text-slate-600">
                <svg className="w-4 h-4 text-orange-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="font-medium text-sm">{fechaStr}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <svg className="w-4 h-4 text-orange-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium text-sm">{evento.hora}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <svg className="w-4 h-4 text-orange-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                <span className="font-medium text-sm">{evento.pueblo.nombre}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <svg className="w-4 h-4 text-orange-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-medium text-sm">{evento.precio}</span>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">{t('description')}</h2>
              {isLocked ? (
                <div className="relative overflow-hidden">
                  <p className="text-slate-600 leading-relaxed">
                    {evento.descripcion.slice(0, 120)}...
                  </p>
                  <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent" />
                </div>
              ) : (
                <TranslateableContent descripcion={evento.descripcion} locale={locale} />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 p-6 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
              {isLocked ? (
                <div className="text-center space-y-4 py-2">
                  <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-3xl">
                    ⭐
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-lg">{t('locked_title')}</p>
                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                      {t('locked_desc')}
                    </p>
                  </div>
                  <Link href="/premium" className="btn-primary block text-center">
                    {t('locked_cta')}
                  </Link>
                </div>
              ) : (
                <>
                  {evento.llegar && (
                    <a
                      href={evento.llegar}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md shadow-blue-100 flex items-center justify-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      {t('go_eventbrite')}
                    </a>
                  )}
                  <div className="border-t border-slate-100 pt-4 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t('date')}</span>
                      <span className="font-medium text-slate-800">{fechaStr}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t('time')}</span>
                      <span className="font-medium text-slate-800">{evento.hora}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t('place')}</span>
                      <span className="font-medium text-slate-800">{evento.pueblo.nombre}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t('price')}</span>
                      <span className="font-medium text-slate-800">{evento.precio}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">{t('category')}</span>
                      <span className="font-medium text-slate-800">{catLabel}</span>
                    </div>
                  </div>

                  <ShareButton
                    titulo={evento.titulo}
                    fecha={fechaStr}
                    precio={evento.precio}
                    url={shareUrl}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
