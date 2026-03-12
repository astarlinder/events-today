'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm]     = useState({ dni: '', nombre: '', apellidos: '', email: '', password: '' })
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res  = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) setError(data.error || 'Error al registrarse.')
    else router.push('/login?registered=1')
  }

  const field = (label: string, key: keyof typeof form, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
      <input
        type={type}
        placeholder={placeholder || label}
        value={form[key]}
        onChange={e => setForm({ ...form, [key]: e.target.value })}
        required
        className="input-field"
      />
    </div>
  )

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex lg:w-2/5 relative items-end p-12"
        style={{ backgroundImage: 'url(/img/desktop/p6.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
        <div className="relative z-10">
          <span className="text-white/40 text-sm uppercase tracking-widest font-medium">Events Today</span>
          <h2 className="text-4xl font-extrabold text-white mt-2 mb-3 leading-tight">
            Únete a la<br />comunidad.
          </h2>
          <p className="text-white/60 max-w-xs text-sm">
            Regístrate gratis y empieza a descubrir eventos únicos en toda Mallorca.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            {['✓ Acceso a 27+ eventos', '✓ Filtros por pueblo y categoría', '✓ Premium desde 5€/mes'].map(b => (
              <span key={b} className="text-white/70 text-sm">{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-slate-50 overflow-y-auto">
        <div className="w-full max-w-md animate-fade-up">

          <div className="mb-8">
            <Link href="/" className="text-2xl font-extrabold tracking-tight text-slate-900">
              Events <span className="text-orange-500">Today</span>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 mt-6 mb-1">Crear cuenta</h1>
            <p className="text-slate-500">Es gratis — siempre lo será.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {field('DNI', 'dni', 'text', 'Ej: 12345678A')}
            <div className="grid grid-cols-2 gap-4">
              {field('Nombre de usuario', 'nombre', 'text', 'Tu nombre')}
              {field('Apellidos', 'apellidos', 'text', 'Tus apellidos')}
            </div>
            {field('Email', 'email', 'email', 'tu@email.com')}
            {field('Contraseña', 'password', 'password', 'Mínimo 6 caracteres')}

            {error && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 rounded-xl px-4 py-3 text-sm">
                <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full !py-3.5 mt-2">
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Creando cuenta...
                </span>
              ) : 'Crear cuenta gratis'}
            </button>
          </form>

          <p className="text-center text-slate-500 mt-6 text-sm">
            ¿Ya tienes cuenta?{' '}
            <Link href="/login" className="text-orange-500 font-semibold hover:text-orange-600">
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
