'use client'
import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'

interface Props {
  descripcion: string
  locale: string
}

export default function TranslateableContent({ descripcion, locale }: Props) {
  const [translated, setTranslated] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)
  const [error, setError] = useState(false)
  const t = useTranslations('event_detail')

  const shouldTranslate = locale !== 'es'

  useEffect(() => {
    if (!shouldTranslate) return

    setLoading(true)
    setError(false)

    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: descripcion, target: locale }),
    })
      .then(res => {
        if (!res.ok) throw new Error()
        return res.json()
      })
      .then(data => {
        setTranslated(data.translatedText)
        setLoading(false)
      })
      .catch(() => {
        setError(true)
        setLoading(false)
      })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale])

  const displayText = shouldTranslate && translated && !showOriginal
    ? translated
    : descripcion

  return (
    <>
      {loading ? (
        <div className="space-y-2 animate-pulse">
          <div className="h-4 bg-slate-100 rounded w-full" />
          <div className="h-4 bg-slate-100 rounded w-5/6" />
          <div className="h-4 bg-slate-100 rounded w-4/5" />
          <div className="h-4 bg-slate-100 rounded w-full" />
          <div className="h-4 bg-slate-100 rounded w-3/4" />
        </div>
      ) : (
        <p className="text-slate-600 leading-relaxed">{displayText}</p>
      )}

      {shouldTranslate && !loading && !error && translated && (
        <div className="mt-3 flex items-center gap-3">
          <span className="text-xs text-slate-400">✨ {t('translated_note')}</span>
          <button
            onClick={() => setShowOriginal(prev => !prev)}
            className="text-xs text-orange-500 hover:underline font-medium transition-colors"
          >
            {showOriginal ? t('translate') : t('show_original')}
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs text-red-400">{t('translate_error')}</p>
      )}
    </>
  )
}
