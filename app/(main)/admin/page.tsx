import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import NavBar from '@/components/NavBar'
import Link from 'next/link'

export default async function AdminPage() {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any).role !== 'ADMIN') redirect('/busqueda')

  const [usuarios, totalEventos, totalPremium] = await Promise.all([
    prisma.usuario.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, nombre: true, apellidos: true, email: true, premium: true, role: true, createdAt: true },
    }),
    prisma.evento.count(),
    prisma.usuario.count({ where: { premium: true } }),
  ])

  const stats = [
    { label: 'Usuarios',       value: usuarios.length, icon: '👥', color: 'bg-blue-50 text-blue-600'   },
    { label: 'Premium',        value: totalPremium,     icon: '⭐', color: 'bg-amber-50 text-amber-600' },
    { label: 'Eventos',        value: totalEventos,     icon: '🎭', color: 'bg-orange-50 text-orange-600'},
    { label: 'Pueblos',        value: 5,                icon: '📍', color: 'bg-green-50 text-green-600'  },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <NavBar />

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">Panel de Administración</h1>
            <p className="text-slate-500 text-sm mt-0.5">Gestiona usuarios y eventos de la plataforma</p>
          </div>
          <Link href="/admin/eventos" className="btn-primary !py-2.5 !px-5 !text-sm">
            + Gestionar Eventos
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {stats.map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 ${s.color}`}>
                {s.icon}
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{s.value}</div>
              <div className="text-slate-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-800">Usuarios registrados</h2>
            <span className="text-sm text-slate-400">{usuarios.length} en total</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 text-left font-semibold">Usuario</th>
                  <th className="px-6 py-3 text-left font-semibold">Email</th>
                  <th className="px-6 py-3 text-left font-semibold">Rol</th>
                  <th className="px-6 py-3 text-left font-semibold">Estado</th>
                  <th className="px-6 py-3 text-left font-semibold">Registro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {usuarios.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                          {u.nombre.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800">{u.nombre}</p>
                          <p className="text-xs text-slate-400">{u.apellidos}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">{u.email}</td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        u.role === 'ADMIN'
                          ? 'bg-red-50 text-red-600 border border-red-100'
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {u.role === 'ADMIN' ? '🔑 Admin' : 'Usuario'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      {u.premium
                        ? <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold px-2.5 py-0.5 rounded-full">⭐ Premium</span>
                        : <span className="text-slate-300 text-xs">Gratuito</span>}
                    </td>
                    <td className="px-6 py-3.5 text-slate-400 text-xs">
                      {new Date(u.createdAt).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
