'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

interface Evento {
  id: number
  titulo: string
  foto: string | null
  descripcion: string
  precio: string
  hora: string
  fecha: string
  categoria: string
  llegar: string | null
  isPremium: boolean
  pueblo: { nombre: string }
}

interface Props {
  evento: Evento
  isPremiumUser: boolean
}

const CAT_GRADIENTS: Record<string, string> = {
  MUSICA:        'from-violet-500 to-purple-700',
  GASTRONOMIA:   'from-orange-400 to-red-500',
  CULTURA:       'from-amber-400 to-yellow-600',
  MERCADILLOS:   'from-emerald-400 to-teal-600',
  OCIO_NOCTURNO: 'from-pink-500 to-rose-700',
  DEPORTES:      'from-sky-400 to-blue-600',
  FAMILIA:       'from-lime-400 to-green-600',
  OTROS:         'from-slate-400 to-slate-600',
}

const CAT_ICONS: Record<string, string> = {
  MUSICA: '🎵', GASTRONOMIA: '🍴', CULTURA: '🏛️', MERCADILLOS: '🛍️',
  OCIO_NOCTURNO: '🎉', DEPORTES: '🚴', FAMILIA: '👨‍👩‍👧', OTROS: '📅',
}

const DISCOUNTS = [10, 15, 20, 25, 30]

export default function EventCard({ evento, isPremiumUser }: Props) {
  const [imgError, setImgError] = useState(false)
  const tCat = useTranslations('categories')
  const tCommon = useTranslations('common')

  const discount = isPremiumUser && evento.isPremium
    ? DISCOUNTS[evento.id % DISCOUNTS.length]
    : null

  const fecha = new Date(evento.fecha)
  const fechaStr = isNaN(fecha.getTime())
    ? tCommon('confirm_date')
    : fecha.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })

  const imgSrc = evento.foto
    ? evento.foto.startsWith('http') ? evento.foto : `/${evento.foto.replace(/\\/g, '/')}`
    : null

  const catLabel = `${CAT_ICONS[evento.categoria] ?? '📅'} ${tCat(evento.categoria as any) ?? evento.categoria}`

  return (
    <Link href={`/eventos/${evento.id}`} className="block">
    <article className="card-hover bg-white rounded-2xl overflow-hidden flex flex-col border border-slate-100 shadow-sm">
      {/* Image */}
      <div className={`relative h-44 overflow-hidden shrink-0 bg-gradient-to-br ${CAT_GRADIENTS[evento.categoria] ?? 'from-slate-400 to-slate-600'}`}>
        {imgSrc && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgSrc}
            alt={evento.titulo}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            {CAT_ICONS[evento.categoria] ?? '📅'}
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full cat-${evento.categoria}`}>
            {catLabel}
          </span>
          {evento.isPremium && (
            <span className="bg-amber-400 text-amber-900 text-xs font-bold px-2 py-1 rounded-full">
              ⭐ {tCommon('premium_badge')}
            </span>
          )}
        </div>

        {/* Price overlay on bottom */}
        <div className="absolute bottom-3 left-3">
          <span className="bg-white/90 backdrop-blur text-slate-900 font-bold text-sm px-2.5 py-1 rounded-lg">
            {evento.precio}
          </span>
          {discount && (
            <span className="ml-1.5 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg">
              −{discount}%
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        <h3 className="font-bold text-slate-900 leading-snug line-clamp-2">{evento.titulo}</h3>
        <p className="text-slate-500 text-sm leading-relaxed line-clamp-2">{evento.descripcion}</p>

        {/* Meta */}
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-400 mt-auto">
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {fechaStr}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {evento.hora}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            {evento.pueblo.nombre}
          </span>
        </div>

      </div>
    </article>
    </Link>
  )
}
