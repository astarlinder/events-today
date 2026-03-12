import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Buscar Eventos en Mallorca 2026 — Events Today',
  description: 'Encuentra conciertos, mercadillos, fiestas y planes gastronómicos en Mallorca. Filtra por categoría, pueblo y fecha. Actualizado cada día.',
  openGraph: {
    title: 'Buscar Eventos en Mallorca — Events Today',
    description: 'Encuentra los mejores planes en Mallorca: música, gastronomía, cultura, mercadillos y mucho más.',
    type: 'website',
  },
}

export default function BusquedaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
