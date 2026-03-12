'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import NavBar from '@/components/NavBar'
import EventCard from '@/components/EventCard'
import PremiumBanner from '@/components/PremiumBanner'

const CATEGORIAS = [
  { value: 'MUSICA',        icon: '🎵' },
  { value: 'GASTRONOMIA',   icon: '🍴' },
  { value: 'CULTURA',       icon: '🏛️' },
  { value: 'MERCADILLOS',   icon: '🛍️' },
  { value: 'OCIO_NOCTURNO', icon: '🎉' },
  { value: 'DEPORTES',      icon: '🚴' },
  { value: 'FAMILIA',       icon: '👨‍👩‍👧' },
  { value: 'OTROS',         icon: '📅' },
]

interface Pueblo { id: number; nombre: string }
interface Evento {
  id: number; titulo: string; foto: string | null; descripcion: string
  precio: string; hora: string; fecha: string; categoria: string
  llegar: string | null; isPremium: boolean; pueblo: { nombre: string }
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
      <div className="skeleton h-44 w-full" />
      <div className="p-4 space-y-2.5">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-full" />
        <div className="skeleton h-3 w-2/3" />
        <div className="flex gap-2 mt-3">
          <div className="skeleton h-3 w-16" />
          <div className="skeleton h-3 w-12" />
          <div className="skeleton h-3 w-14" />
        </div>
      </div>
    </div>
  )
}

export default function BusquedaPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const t = useTranslations('search_page')
  const tCat = useTranslations('categories')

  const [pueblos, setPueblos]       = useState<Pueblo[]>([])
  const [eventos, setEventos]       = useState<Evento[]>([])
  const [puebloId, setPuebloId]     = useState('')
  const [categorias, setCategorias] = useState<string[]>([])
  const [filtroFecha, setFiltroFecha] = useState<'HOY' | 'MANANA' | 'FINDE' | 'CUSTOM' | null>(null)
  const [fechaCustom, setFechaCustom] = useState('')
  const [loading, setLoading]       = useState(false)
  const [searched, setSearched]     = useState(false)

  const isPremium = (session?.user as any)?.premium as boolean

  const currentLang = typeof document !== 'undefined'
    ? document.cookie.match(/locale=([^;]+)/)?.[1] ?? 'es'
    : 'es'

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    fetch('/api/pueblos').then(r => r.json()).then(setPueblos)
  }, [])

  const toggleCategoria = (val: string) =>
    setCategorias(prev => prev.includes(val) ? prev.filter(c => c !== val) : [...prev, val])

  function getDateRange(): { start: string; end: string } | null {
    const now = new Date()
    const sod = (d: Date) => { const x = new Date(d); x.setHours(0,0,0,0); return x }
    const eod = (d: Date) => { const x = new Date(d); x.setHours(23,59,59,999); return x }

    if (filtroFecha === 'HOY') {
      return { start: sod(now).toISOString(), end: eod(now).toISOString() }
    }
    if (filtroFecha === 'MANANA') {
      const manana = new Date(now); manana.setDate(now.getDate() + 1)
      return { start: sod(manana).toISOString(), end: eod(manana).toISOString() }
    }
    if (filtroFecha === 'FINDE') {
      const day = now.getDay() // 0=Dom, 5=Vie, 6=Sab
      const diffViernes = day <= 5 ? 5 - day : 6
      const viernes = new Date(now); viernes.setDate(now.getDate() + diffViernes); viernes.setHours(18,0,0,0)
      const domingo = new Date(viernes); domingo.setDate(viernes.getDate() + 2); domingo.setHours(23,59,59,999)
      return { start: viernes.toISOString(), end: domingo.toISOString() }
    }
    if (filtroFecha === 'CUSTOM' && fechaCustom) {
      const d = new Date(fechaCustom)
      return { start: sod(d).toISOString(), end: eod(d).toISOString() }
    }
    return null
  }

  function labelFiltroFecha(): string {
    if (filtroFecha === 'HOY') return t('today')
    if (filtroFecha === 'MANANA') return t('tomorrow')
    if (filtroFecha === 'FINDE') return t('weekend')
    if (filtroFecha === 'CUSTOM' && fechaCustom) {
      return new Date(fechaCustom).toLocaleDateString(currentLang, { day: '2-digit', month: 'short' })
    }
    return ''
  }

  const buscar = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (puebloId) params.set('puebloId', puebloId)
    categorias.forEach(c => params.append('categoria', c))
    const range = getDateRange()
    if (range) { params.set('fechaStart', range.start); params.set('fechaEnd', range.end) }
    const res = await fetch(`/api/eventos?${params}`)
    const data = await res.json()
    setEventos(Array.isArray(data) ? data : [])
    setLoading(false)
    setSearched(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puebloId, categorias, filtroFecha, fechaCustom])

  if (status === 'loading') return null

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      {/* Search hero */}
      <div
        className="relative bg-cover bg-center py-14 px-6"
        style={{ backgroundImage: 'url(/img/desktop/busc.jpg)' }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/70 via-slate-900/60 to-slate-900/80" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
            {t('title')}
          </h1>
          <p className="text-white/60 mb-8">
            {t('subtitle')}
          </p>

          <div className="glass rounded-2xl p-5 text-left space-y-4">
            {/* Categorías */}
            <div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2.5">{t('category_label')}</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIAS.map(c => (
                  <button
                    key={c.value}
                    onClick={() => toggleCategoria(c.value)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                      categorias.includes(c.value)
                        ? 'border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-200'
                        : 'border-slate-200 text-slate-600 hover:border-orange-300 bg-white'
                    }`}
                  >
                    <span className="text-base">{c.icon}</span>
                    {tCat(c.value as any)}
                  </button>
                ))}
              </div>
            </div>

            {/* Fecha */}
            <div>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2.5">{t('date_label')}</p>
              <div className="flex flex-wrap gap-2">
                {(['HOY', 'MANANA', 'FINDE'] as const).map((f) => {
                  const labels: Record<string, string> = {
                    HOY: t('today'),
                    MANANA: t('tomorrow'),
                    FINDE: t('weekend'),
                  }
                  return (
                    <button
                      key={f}
                      onClick={() => setFiltroFecha(prev => prev === f ? null : f)}
                      className={`px-3.5 py-2 rounded-xl border-2 text-sm font-semibold transition-all ${
                        filtroFecha === f
                          ? 'border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-200'
                          : 'border-slate-200 text-slate-600 hover:border-orange-300 bg-white'
                      }`}
                    >
                      {labels[f]}
                    </button>
                  )
                })}
                <input
                  type="date"
                  value={fechaCustom}
                  onChange={e => { setFechaCustom(e.target.value); setFiltroFecha(e.target.value ? 'CUSTOM' : null) }}
                  className={`px-3.5 py-2 rounded-xl border-2 text-sm font-semibold transition-all bg-white text-slate-600 cursor-pointer ${
                    filtroFecha === 'CUSTOM'
                      ? 'border-orange-500 shadow-md shadow-orange-200'
                      : 'border-slate-200 hover:border-orange-300'
                  }`}
                />
              </div>
            </div>

            {/* Pueblo + buscar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="flex-1">
                <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-2">{t('town_label')}</p>
                <select
                  value={puebloId}
                  onChange={e => setPuebloId(e.target.value)}
                  className="input-field !py-2.5"
                >
                  <option value="">{t('all_towns')}</option>
                  {pueblos.map(p => (
                    <option key={p.id} value={p.id}>{p.nombre}</option>
                  ))}
                </select>
              </div>
              <div className="sm:pt-6">
                <button
                  onClick={buscar}
                  disabled={loading}
                  className="btn-primary w-full sm:w-auto !px-10"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                      {t('searching')}
                    </span>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      {t('search_button')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {!isPremium && <PremiumBanner />}

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Results header */}
        {!loading && searched && (
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-slate-500 text-sm">
              {eventos.length > 0
                ? eventos.length === 1 ? t('results', { count: eventos.length }) : t('results_plural', { count: eventos.length })
                : t('no_results')}
            </p>
            {filtroFecha && (
              <span className="inline-flex items-center gap-1.5 bg-orange-500 text-white px-3 py-1 rounded-lg text-sm font-medium">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {labelFiltroFecha()}
                <button onClick={() => { setFiltroFecha(null); setFechaCustom('') }} className="ml-1 hover:text-orange-200 transition-colors">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
          </div>
        )}

        {/* Empty state */}
        {!loading && searched && eventos.length === 0 && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">{t('no_results_title')}</h3>
            <p className="text-slate-400 mb-6">{t('no_results_sub')}</p>
            <button
              onClick={() => { setCategorias([]); setPuebloId(''); setSearched(false); }}
              className="text-orange-500 font-semibold hover:underline text-sm"
            >
              {t('clear_filters')}
            </button>
          </div>
        )}

        {/* Initial state */}
        {!loading && !searched && (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🌴</div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">{t('discover_title')}</h3>
            <p className="text-slate-400">{t('discover_sub')}</p>
          </div>
        )}

        {/* Grid */}
        {!loading && eventos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-fade-in">
            {eventos.map(ev => (
              <EventCard key={ev.id} evento={ev} isPremiumUser={isPremium} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
