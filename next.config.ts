import type { NextConfig } from 'next'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n/request.ts')

// CSP: define exactamente de dónde pueden venir scripts, estilos e imágenes
// unsafe-inline e unsafe-eval son necesarios para Next.js (RSC + Tailwind)
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.evbuc.com https://*.eventbrite.com https://*.supabase.co",
  "connect-src 'self'",
  "frame-ancestors 'none'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  // Evita que la app se cargue en iframes de otros dominios (clickjacking)
  { key: 'X-Frame-Options',          value: 'SAMEORIGIN' },
  // El navegador no adivina el tipo MIME (evita MIME sniffing attacks)
  { key: 'X-Content-Type-Options',   value: 'nosniff' },
  // Solo envía el origen en peticiones cross-origin, no la URL completa
  { key: 'Referrer-Policy',          value: 'strict-origin-when-cross-origin' },
  // Fuerza HTTPS durante 2 años en producción
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  // Desactiva APIs del navegador que no usamos
  { key: 'Permissions-Policy',       value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  // Activa prefetch DNS para mejorar rendimiento
  { key: 'X-DNS-Prefetch-Control',   value: 'on' },
]

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ]
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'img.evbuc.com' },
      { protocol: 'https', hostname: 'cdn.evbuc.com' },
      { protocol: 'https', hostname: '*.evbuc.com' },
      { protocol: 'https', hostname: '*.eventbrite.com' },
    ],
  },
}

export default withNextIntl(nextConfig)
