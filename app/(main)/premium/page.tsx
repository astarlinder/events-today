'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import NavBar from '@/components/NavBar'

const BENEFITS = [
  { icon: '🎟️', title: 'Eventos exclusivos',   desc: 'Accede a eventos Premium no visibles para usuarios gratuitos.' },
  { icon: '💸', title: 'Descuentos de hasta 30%', desc: 'Ahorra en entradas de conciertos, restaurantes y más.' },
  { icon: '🔔', title: 'Acceso anticipado',      desc: 'Entérate de nuevos eventos antes que nadie.' },
  { icon: '📵', title: 'Sin banners',            desc: 'Experiencia limpia sin publicidad ni interrupciones.' },
]

export default function PremiumPage() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [done, setDone]       = useState(false)
  const isPremium = (session?.user as any)?.premium as boolean

  async function activar() {
    setLoading(true)
    await fetch('/api/premium', { method: 'POST' })
    await update({ premium: true })
    setDone(true)
    setLoading(false)
    setTimeout(() => router.push('/busqueda'), 2000)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      <div className="max-w-5xl mx-auto px-6 py-16">

        {/* Header */}
        <div className="text-center mb-14 animate-fade-up">
          <span className="inline-block bg-amber-100 text-amber-700 text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
            ⭐ Premium
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-3">
            Saca el máximo partido<br className="hidden sm:block" /> a Mallorca
          </h1>
          <p className="text-slate-500 text-lg max-w-xl mx-auto">
            Accede a todos los eventos, descuentos exclusivos y mucho más por solo 5€ al mes.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-14 animate-fade-up delay-100">
          {/* Free */}
          <div className="bg-white rounded-2xl border border-slate-200 p-7 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-bold text-slate-800">Gratuito</h2>
              <span className="text-xs bg-slate-100 text-slate-500 font-semibold px-2.5 py-1 rounded-full">Actual</span>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 mb-5">0€<span className="text-sm font-normal text-slate-400">/mes</span></div>
            <ul className="space-y-3">
              {[
                { ok: true,  t: 'Acceso a eventos públicos' },
                { ok: true,  t: 'Filtros por pueblo y categoría' },
                { ok: false, t: 'Eventos exclusivos Premium' },
                { ok: false, t: 'Descuentos en entradas' },
                { ok: false, t: 'Acceso anticipado' },
              ].map(item => (
                <li key={item.t} className="flex items-center gap-2.5 text-sm">
                  {item.ok
                    ? <svg className="w-4 h-4 text-green-500 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    : <svg className="w-4 h-4 text-slate-200 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                  }
                  <span className={item.ok ? 'text-slate-700' : 'text-slate-300'}>{item.t}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Premium */}
          <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-7 shadow-xl overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-lg font-bold text-white">Premium</h2>
                <span className="text-xs bg-orange-500 text-white font-semibold px-2.5 py-1 rounded-full">⭐ Recomendado</span>
              </div>
              <div className="text-3xl font-extrabold text-white mb-5">5€<span className="text-sm font-normal text-white/40">/mes</span></div>
              <ul className="space-y-3">
                {[
                  'Acceso a eventos públicos',
                  'Filtros por pueblo y categoría',
                  'Eventos exclusivos Premium',
                  'Descuentos en entradas',
                  'Acceso anticipado',
                ].map(t => (
                  <li key={t} className="flex items-center gap-2.5 text-sm">
                    <svg className="w-4 h-4 text-orange-400 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                    <span className="text-white/80">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Payment card */}
        <div className="max-w-md mx-auto bg-white rounded-2xl border border-slate-200 shadow-sm p-8 animate-fade-up delay-200">
          <h3 className="font-bold text-slate-800 mb-1">Datos de pago</h3>
          <p className="text-slate-400 text-xs mb-5">Modo demo — no se procesa ningún pago real</p>

          <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white rounded-xl p-5 mb-5 shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <div>
                <p className="text-xs text-white/40 uppercase tracking-widest">Titular</p>
                <p className="font-semibold mt-0.5">{session?.user?.name ?? 'Usuario'}</p>
              </div>
              <svg className="w-10 h-6 opacity-80" viewBox="0 0 38 24" fill="none">
                <circle cx="15" cy="12" r="10" fill="#EB001B" opacity="0.9"/>
                <circle cx="23" cy="12" r="10" fill="#F79E1B" opacity="0.9"/>
              </svg>
            </div>
            <div className="flex gap-2 mb-4">
              {['5264', '9503', '1257', '1598'].map((p, i) => (
                <input key={i} type="text" defaultValue={p} maxLength={4} readOnly
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-2 py-2 text-center text-sm font-mono font-semibold tracking-wider" />
              ))}
            </div>
            <p className="text-white/30 text-xs text-center">Tarjeta demo · No se realiza ningún cargo</p>
          </div>

          {isPremium || done ? (
            <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 rounded-xl px-5 py-4">
              <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              <div>
                <p className="font-semibold">¡Ya eres Premium!</p>
                <p className="text-sm text-green-600">Redirigiendo a tus eventos...</p>
              </div>
            </div>
          ) : (
            <button onClick={activar} disabled={loading} className="btn-primary w-full !py-3.5">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Activando...
                </span>
              ) : '⭐ Activar Premium — 5€/mes'}
            </button>
          )}
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-14 animate-fade-up delay-300">
          {BENEFITS.map(b => (
            <div key={b.title} className="bg-white rounded-2xl border border-slate-100 p-5 text-center shadow-sm">
              <div className="text-3xl mb-2">{b.icon}</div>
              <p className="font-bold text-slate-800 text-sm mb-1">{b.title}</p>
              <p className="text-slate-400 text-xs leading-relaxed">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
