'use client'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import LangSwitcher from './LangSwitcher'

export default function NavBar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const t = useTranslations('nav')
  const isPremium = (session?.user as any)?.premium as boolean
  const isAdmin   = (session?.user as any)?.role === 'ADMIN'
  const name = session?.user?.name ?? ''
  const currentLang = typeof document !== 'undefined'
    ? document.cookie.match(/locale=([^;]+)/)?.[1] ?? 'es'
    : 'es'

  const navLink = (href: string, label: string) => {
    const active = pathname === href
    return (
      <Link
        href={href}
        className={`text-sm font-medium transition-colors ${active ? 'text-orange-500' : 'text-slate-600 hover:text-slate-900'}`}
      >
        {label}
      </Link>
    )
  }

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/busqueda" className="text-xl font-extrabold tracking-tight text-slate-900 shrink-0">
          Events <span className="text-orange-500">Today</span>
        </Link>

        {/* Nav links */}
        <nav className="hidden sm:flex items-center gap-6">
          {navLink('/busqueda', t('search'))}
          {!isPremium && navLink('/premium', t('premium'))}
          {isAdmin && navLink('/admin', t('admin'))}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3 ml-auto">
          <LangSwitcher current={currentLang} />
          {isPremium && (
            <span className="hidden sm:flex items-center gap-1 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-2.5 py-1 rounded-full">
              ⭐ Premium
            </span>
          )}

          {/* Avatar */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {name.charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:block text-sm font-semibold text-slate-700">{name}</span>
          </div>

          {!isPremium && (
            <Link
              href="/premium"
              className="hidden sm:inline-flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
            >
              ⭐ Hacerse Premium
            </Link>
          )}

          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-600 transition-colors"
            title={t('logout')}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="hidden sm:block">{t('logout')}</span>
          </button>
        </div>
      </div>
    </header>
  )
}
