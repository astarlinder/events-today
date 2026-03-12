'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'

const CATEGORIAS = ['MUSICA', 'GASTRONOMIA', 'CULTURA', 'MERCADILLOS', 'OCIO_NOCTURNO', 'DEPORTES', 'FAMILIA', 'OTROS']
const CAT_ICONS: Record<string, string> = { MUSICA: '🎵', GASTRONOMIA: '🍴', CULTURA: '🏛️', MERCADILLOS: '🛍️', OCIO_NOCTURNO: '🎉', DEPORTES: '🚴', FAMILIA: '👨‍👩‍👧', OTROS: '📅' }

interface Evento { id: number; titulo: string; categoria: string; precio: string; hora: string; isPremium: boolean; pueblo: { nombre: string } }
interface Pueblo  { id: number; nombre: string }

const EMPTY = { titulo: '', foto: '', descripcion: '', precio: '', hora: '', fecha: '', puebloId: '', categoria: 'MUSICA', llegar: '', isPremium: false }

export default function AdminEventosPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const [eventos, setEventos]   = useState<Evento[]>([])
  const [pueblos, setPueblos]   = useState<Pueblo[]>([])
  const [form, setForm]         = useState(EMPTY)
  const [msg, setMsg]           = useState<{ text: string; type: 'ok' | 'err' } | null>(null)
  const [loading, setLoading]   = useState(false)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') { router.push('/login'); return }
    if (status === 'authenticated' && (session?.user as any)?.role !== 'ADMIN') router.push('/busqueda')
  }, [status, session, router])

  useEffect(() => {
    fetch('/api/pueblos').then(r => r.json()).then(setPueblos)
    fetch('/api/eventos').then(r => r.json()).then(d => setEventos(Array.isArray(d) ? d : []))
  }, [])

  async function crear(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMsg(null)
    const res  = await fetch('/api/eventos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, puebloId: Number(form.puebloId) }) })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) { setMsg({ text: data.error, type: 'err' }); return }
    setMsg({ text: 'Evento creado correctamente.', type: 'ok' })
    setForm(EMPTY)
    setShowForm(false)
    fetch('/api/eventos').then(r => r.json()).then(d => setEventos(Array.isArray(d) ? d : []))
  }

  async function borrar(id: number, titulo: string) {
    if (!confirm(`¿Eliminar "${titulo}"? Esta acción no se puede deshacer.`)) return
    await fetch(`/api/eventos/${id}`, { method: 'DELETE' })
    setEventos(prev => prev.filter(ev => ev.id !== id))
    setMsg({ text: 'Evento eliminado.', type: 'ok' })
  }

  if (status === 'loading') return null

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Link href="/admin" className="text-slate-400 hover:text-slate-600 text-sm transition-colors">
                ← Panel Admin
              </Link>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Gestionar Eventos</h1>
            <p className="text-slate-500 text-sm">{eventos.length} evento{eventos.length !== 1 ? 's' : ''} en total</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary !py-2.5 !px-5 !text-sm"
          >
            {showForm ? '✕ Cancelar' : '+ Crear evento'}
          </button>
        </div>

        {/* Feedback message */}
        {msg && (
          <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium border ${
            msg.type === 'ok' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-600'
          }`}>
            {msg.type === 'ok'
              ? <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
              : <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
            }
            {msg.text}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 animate-fade-up">
            <h2 className="font-bold text-slate-800 mb-5">Nuevo evento</h2>
            <form onSubmit={crear} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Título *</label>
                <input required placeholder="Nombre del evento" value={form.titulo}
                  onChange={e => setForm({ ...form, titulo: e.target.value })}
                  className="input-field" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Descripción *</label>
                <textarea required placeholder="Describe el evento..." value={form.descripcion}
                  onChange={e => setForm({ ...form, descripcion: e.target.value })}
                  rows={3}
                  className="input-field resize-none" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Precio *</label>
                <input required placeholder="Ej: 20€ o Free" value={form.precio}
                  onChange={e => setForm({ ...form, precio: e.target.value })}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Hora *</label>
                <input required placeholder="Ej: 22:00" value={form.hora}
                  onChange={e => setForm({ ...form, hora: e.target.value })}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Fecha *</label>
                <input required type="date" value={form.fecha}
                  onChange={e => setForm({ ...form, fecha: e.target.value })}
                  className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Pueblo *</label>
                <select required value={form.puebloId}
                  onChange={e => setForm({ ...form, puebloId: e.target.value })}
                  className="input-field bg-white">
                  <option value="">Seleccionar...</option>
                  {pueblos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Categoría</label>
                <select value={form.categoria}
                  onChange={e => setForm({ ...form, categoria: e.target.value })}
                  className="input-field bg-white">
                  {CATEGORIAS.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">URL imagen</label>
                <input placeholder="img/eventos/imagen.jpg" value={form.foto}
                  onChange={e => setForm({ ...form, foto: e.target.value })}
                  className="input-field" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Enlace Google Maps</label>
                <input placeholder="https://goo.gl/maps/..." value={form.llegar}
                  onChange={e => setForm({ ...form, llegar: e.target.value })}
                  className="input-field" />
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer sm:col-span-2">
                <div
                  onClick={() => setForm({ ...form, isPremium: !form.isPremium })}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer ${form.isPremium ? 'bg-orange-500' : 'bg-slate-200'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${form.isPremium ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </div>
                <span className="text-sm font-medium text-slate-700">Evento exclusivo Premium</span>
              </label>
              <div className="sm:col-span-2 flex justify-end">
                <button type="submit" disabled={loading} className="btn-primary !px-8">
                  {loading ? 'Creando...' : 'Crear evento'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Events table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-50">
            <h2 className="font-bold text-slate-800">Todos los eventos</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 text-left font-semibold">Evento</th>
                  <th className="px-6 py-3 text-left font-semibold">Categoría</th>
                  <th className="px-6 py-3 text-left font-semibold">Pueblo</th>
                  <th className="px-6 py-3 text-left font-semibold">Precio</th>
                  <th className="px-6 py-3 text-left font-semibold">Tipo</th>
                  <th className="px-6 py-3 text-right font-semibold">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {eventos.map(ev => (
                  <tr key={ev.id} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="px-6 py-3.5 font-semibold text-slate-800">{ev.titulo}</td>
                    <td className="px-6 py-3.5">
                      <span className="text-sm">{CAT_ICONS[ev.categoria]} {ev.categoria.toLowerCase()}</span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{ev.pueblo.nombre}</td>
                    <td className="px-6 py-3.5 font-medium text-slate-700">{ev.precio}</td>
                    <td className="px-6 py-3.5">
                      {ev.isPremium
                        ? <span className="text-xs bg-amber-50 text-amber-700 border border-amber-100 font-semibold px-2 py-0.5 rounded-full">⭐ Premium</span>
                        : <span className="text-xs text-slate-300">Público</span>}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        onClick={() => borrar(ev.id, ev.titulo)}
                        className="text-xs text-slate-300 hover:text-red-500 group-hover:text-slate-400 font-semibold transition-colors"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {eventos.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      No hay eventos. Crea el primero.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
