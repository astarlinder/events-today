import Link from 'next/link'

export default function PremiumBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-lg">
      {/* Decorative blur */}
      <div className="absolute top-0 right-0 w-40 h-40 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-20 w-24 h-24 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xl">⭐</span>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-400">Events Today Premium</span>
        </div>
        <p className="font-bold text-lg">Accede a eventos exclusivos por solo 5€/mes</p>
        <p className="text-white/50 text-sm mt-0.5">Descuentos de hasta 30% y acceso anticipado a todos los eventos.</p>
      </div>

      <Link
        href="/premium"
        className="relative z-10 shrink-0 bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all hover:shadow-lg hover:shadow-orange-500/30 hover:-translate-y-0.5"
      >
        Ver Premium →
      </Link>
    </div>
  )
}
