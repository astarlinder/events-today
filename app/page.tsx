import Link from 'next/link'
import { getTranslations, getLocale } from 'next-intl/server'
import { prisma } from '@/lib/prisma'
import LangSwitcher from '@/components/LangSwitcher'

const CAT_CONFIG = [
  { value: 'MUSICA',        gradient: 'from-violet-500 to-purple-700', icon: '🎵', sub: { es: 'Conciertos y festivales', en: 'Concerts & festivals', de: 'Konzerte & Festivals' } },
  { value: 'GASTRONOMIA',   gradient: 'from-orange-400 to-red-500',    icon: '🍴', sub: { es: 'Catas, brunch y chefs',   en: 'Tastings, brunch & chefs', de: 'Verkostungen & Chefs' } },
  { value: 'CULTURA',       gradient: 'from-amber-400 to-yellow-600',  icon: '🏛️', sub: { es: 'Arte, teatro y tradición', en: 'Art, theatre & tradition', de: 'Kunst & Tradition' } },
  { value: 'MERCADILLOS',   gradient: 'from-emerald-400 to-teal-600',  icon: '🛍️', sub: { es: 'Artesanía y productos',   en: 'Crafts & local products', de: 'Kunsthandwerk & Märkte' } },
  { value: 'OCIO_NOCTURNO', gradient: 'from-pink-500 to-rose-700',     icon: '🎉', sub: { es: 'DJs, clubs y beach clubs', en: 'DJs, clubs & beach clubs', de: 'DJs, Clubs & Beach Clubs' } },
  { value: 'DEPORTES',      gradient: 'from-sky-400 to-blue-600',      icon: '🚴', sub: { es: 'Ciclismo, yoga y rutas',   en: 'Cycling, yoga & routes', de: 'Radfahren, Yoga & Touren' } },
  { value: 'FAMILIA',       gradient: 'from-lime-400 to-green-600',    icon: '👨‍👩‍👧', sub: { es: 'Planes para todos',       en: 'Fun for all the family', de: 'Spaß für die ganze Familie' } },
  { value: 'OTROS',         gradient: 'from-slate-400 to-slate-600',   icon: '📅', sub: { es: 'Talleres y networking',    en: 'Workshops & networking', de: 'Workshops & Networking' } },
]

const CAT_GRADIENTS: Record<string, string> = {
  MUSICA: 'from-violet-500 to-purple-700', GASTRONOMIA: 'from-orange-400 to-red-500',
  CULTURA: 'from-amber-400 to-yellow-600', MERCADILLOS: 'from-emerald-400 to-teal-600',
  OCIO_NOCTURNO: 'from-pink-500 to-rose-700', DEPORTES: 'from-sky-400 to-blue-600',
  FAMILIA: 'from-lime-400 to-green-600', OTROS: 'from-slate-400 to-slate-600',
}

export default async function LandingPage() {
  const locale = await getLocale()
  const t = await getTranslations()

  const now = new Date()
  const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999)
  const findeStart = (() => {
    const d = new Date(now); const day = d.getDay()
    const diff = day <= 5 ? 5 - day : 6
    d.setDate(d.getDate() + diff); d.setHours(18, 0, 0, 0); return d
  })()
  const findeEnd = new Date(findeStart)
  findeEnd.setDate(findeStart.getDate() + 2); findeEnd.setHours(23, 59, 59, 999)

  const [totalEventos, eventosHoy, eventosFinde, totalPueblos] = await Promise.all([
    prisma.evento.count({ where: { isPremium: false } }),
    prisma.evento.findMany({ where: { isPremium: false, fecha: { gte: now, lte: todayEnd } }, include: { pueblo: true }, orderBy: { fecha: 'asc' }, take: 8 }),
    prisma.evento.findMany({ where: { isPremium: false, fecha: { gte: findeStart, lte: findeEnd } }, include: { pueblo: true }, orderBy: { fecha: 'asc' }, take: 6 }),
    prisma.pueblo.count(),
  ])

  const dateLocale = locale === 'de' ? 'de-DE' : locale === 'en' ? 'en-GB' : 'es-ES'
  const fechaHoy = now.toLocaleDateString(dateLocale, { weekday: 'long', day: 'numeric', month: 'long' })
  const fechaCapitalized = fechaHoy.charAt(0).toUpperCase() + fechaHoy.slice(1)

  const STATS = [
    { value: `${totalEventos}+`, label: t('stats.events') },
    { value: `${totalPueblos}`,  label: t('stats.towns') },
    { value: '3',                label: t('stats.languages') },
    { value: '5€',               label: t('stats.premium_price') },
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">

      {/* ── NAV ──────────────────────────────────────────── */}
      <nav className="fixed top-0 inset-x-0 z-50 glass border-b border-white/10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="font-bold text-xl tracking-tight">Events <span className="text-orange-500">Today</span></span>
          <div className="flex items-center gap-4">
            <LangSwitcher current={locale} />
            <Link href="/login" className="text-white/60 hover:text-white font-medium text-sm px-4 py-2 rounded-lg transition-colors">
              {t('nav.login')}
            </Link>
            <Link href="/register" className="btn-primary !py-2 !px-5 !text-sm">
              {t('nav.register')}
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center text-center"
        style={{ backgroundImage: 'url(/img/desktop/p1.jpg)', backgroundSize: 'cover', backgroundPosition: 'center', backgroundAttachment: 'fixed' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/50 to-slate-950" />
        <div className="relative z-10 max-w-4xl mx-auto px-6 pt-24">
          <div className="inline-flex items-center gap-2 bg-orange-500/20 border border-orange-500/30 text-orange-300 text-sm font-medium px-4 py-1.5 rounded-full mb-6 animate-fade-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
            </span>
            {totalEventos} {t('hero.badge')}
          </div>
          <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6 animate-fade-up">
            {t('hero.title')}<br />
            <span className="text-gradient">{t('hero.subtitle')}</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/70 max-w-2xl mx-auto mb-10 animate-fade-up">
            {t('hero.description')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-up">
            <Link href="/register" className="btn-primary !text-base !py-3.5 !px-8">{t('hero.cta_primary')}</Link>
            <Link href="/login" className="inline-flex items-center justify-center px-8 py-3.5 rounded-xl border border-white/20 text-white font-semibold text-base hover:bg-white/10 transition-all">
              {t('hero.cta_secondary')}
            </Link>
          </div>
        </div>
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/40 text-xs animate-fade-in">
          <span>{t('hero.scroll')}</span>
          <svg className="w-4 h-4 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* ── STATS ─────────────────────────────────────────── */}
      <section className="bg-slate-950 py-16 px-6 border-b border-slate-800">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-6">
          {STATS.map(s => (
            <div key={s.label} className="text-center">
              <div className="text-4xl font-extrabold text-gradient mb-1">{s.value}</div>
              <div className="text-white/50 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CATEGORÍAS BENTO ─────────────────────────────── */}
      <section className="bg-slate-900 py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3">{t('categories.title')}</h2>
            <p className="text-white/50 max-w-xl mx-auto">{t('categories.subtitle')}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {CAT_CONFIG.map((cat, i) => (
              <Link key={cat.value} href="/register"
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${cat.gradient} p-5 min-h-[130px] flex flex-col justify-between transition-transform hover:scale-[1.02] hover:shadow-xl ${i === 0 ? 'sm:col-span-2 sm:row-span-2 min-h-[280px]' : ''}`}>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                <div className="relative z-10"><span className="text-3xl">{cat.icon}</span></div>
                <div className="relative z-10">
                  <p className="font-bold text-white text-lg leading-tight">{t(`categories.${cat.value}` as any)}</p>
                  <p className="text-white/70 text-xs mt-0.5">{cat.sub[locale as keyof typeof cat.sub] ?? cat.sub.es}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── EVENTOS HOY ───────────────────────────────────── */}
      {eventosHoy.length > 0 && (
        <section className="bg-slate-950 py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-8 gap-4">
              <div>
                <p className="text-orange-400 text-sm font-semibold uppercase tracking-widest mb-1">{t('sections.today_label')}</p>
                <h2 className="text-3xl sm:text-4xl font-bold">{t('sections.today_title')}</h2>
                <p className="text-white/40 text-sm mt-1">{fechaCapitalized}</p>
              </div>
              <Link href="/register" className="text-sm text-orange-400 hover:text-orange-300 font-semibold whitespace-nowrap transition-colors">
                {t('sections.see_all')}
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-2 px-2 snap-x snap-mandatory">
              {eventosHoy.map(ev => {
                const imgSrc = ev.foto ? (ev.foto.startsWith('http') ? ev.foto : `/${ev.foto.replace(/\\/g, '/')}`) : null
                return (
                  <Link key={ev.id} href="/register"
                    className="group snap-start shrink-0 w-64 bg-slate-800 rounded-2xl overflow-hidden border border-slate-700 hover:border-orange-500/40 transition-all">
                    <div className={`h-36 bg-gradient-to-br ${CAT_GRADIENTS[ev.categoria]} relative overflow-hidden`}>
                      {imgSrc && <img src={imgSrc} alt={ev.titulo} className="w-full h-full object-cover" />}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between">
                        <span className="text-white text-xs font-semibold bg-black/40 backdrop-blur px-2 py-0.5 rounded-full">{ev.hora}</span>
                        <span className="text-white text-xs font-bold bg-orange-500 px-2 py-0.5 rounded-full">{ev.precio}</span>
                      </div>
                    </div>
                    <div className="p-3.5">
                      <p className="font-bold text-white text-sm line-clamp-2 leading-snug">{ev.titulo}</p>
                      <p className="text-white/40 text-xs mt-1">{ev.pueblo.nombre}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── EVENTOS FINDE ─────────────────────────────────── */}
      {eventosFinde.length > 0 && (
        <section className="bg-slate-900 py-24 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-end justify-between mb-8 gap-4">
              <div>
                <p className="text-orange-400 text-sm font-semibold uppercase tracking-widest mb-1">{t('sections.weekend_label')}</p>
                <h2 className="text-3xl sm:text-4xl font-bold">{t('sections.weekend_title')}</h2>
              </div>
              <Link href="/register" className="text-sm text-orange-400 hover:text-orange-300 font-semibold whitespace-nowrap transition-colors">
                {t('sections.see_all')}
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {eventosFinde.map(ev => {
                const imgSrc = ev.foto ? (ev.foto.startsWith('http') ? ev.foto : `/${ev.foto.replace(/\\/g, '/')}`) : null
                const fechaEv = new Date(ev.fecha).toLocaleDateString(dateLocale, { weekday: 'short', day: 'numeric', month: 'short' })
                return (
                  <Link key={ev.id} href="/register"
                    className="group flex gap-4 bg-slate-800/60 hover:bg-slate-800 border border-slate-700/50 hover:border-orange-500/30 rounded-2xl p-4 transition-all">
                    <div className={`shrink-0 w-16 h-16 rounded-xl bg-gradient-to-br ${CAT_GRADIENTS[ev.categoria]} flex items-center justify-center text-2xl overflow-hidden`}>
                      {imgSrc ? <img src={imgSrc} alt="" className="w-full h-full object-cover" /> : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white text-sm line-clamp-2 leading-snug">{ev.titulo}</p>
                      <p className="text-white/40 text-xs mt-1">{fechaEv} · {ev.hora} · {ev.pueblo.nombre}</p>
                      <p className="text-orange-400 text-xs font-semibold mt-1">{ev.precio}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── PREMIUM CTA ──────────────────────────────────── */}
      <section className="bg-gradient-to-r from-orange-600 to-orange-500 py-20 px-6 text-center">
        <p className="text-orange-100/80 text-sm font-semibold uppercase tracking-widest mb-3">{t('premium_cta.label')}</p>
        <h2 className="text-3xl sm:text-4xl font-extrabold mb-3">{t('premium_cta.title')}</h2>
        <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">{t('premium_cta.description')}</p>
        <Link href="/register" className="inline-flex items-center gap-2 bg-white text-orange-600 font-bold px-8 py-3.5 rounded-xl hover:bg-orange-50 transition-colors text-base">
          {t('premium_cta.button')}
        </Link>
      </section>

      {/* ── FOOTER ───────────────────────────────────────── */}
      <footer className="bg-slate-950 border-t border-slate-800 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-white/30 text-sm">
          <span className="font-bold text-white/60 text-base">Events <span className="text-orange-500">Today</span></span>
          <p>© {new Date().getFullYear()} Events Today — Mallorca.</p>
        </div>
      </footer>
    </div>
  )
}
