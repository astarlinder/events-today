'use client'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

const FLAGS: Record<string, string> = { es: '🇪🇸', en: '🇬🇧', de: '🇩🇪' }
const LANGS = ['es', 'en', 'de'] as const

export default function LangSwitcher({ current }: { current: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  async function switchLang(locale: string) {
    await fetch('/api/lang', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale }),
    })
    startTransition(() => router.refresh())
  }

  return (
    <div className="flex items-center gap-1">
      {LANGS.map(lang => (
        <button
          key={lang}
          onClick={() => switchLang(lang)}
          disabled={pending}
          title={lang.toUpperCase()}
          className={`text-lg leading-none transition-all hover:scale-110 ${
            current === lang ? 'opacity-100 scale-110' : 'opacity-40 hover:opacity-70'
          }`}
        >
          {FLAGS[lang]}
        </button>
      ))}
    </div>
  )
}
