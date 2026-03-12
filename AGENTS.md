# Events Today — Coding Standards for AI Review

## Stack
- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4
- Prisma 7 con adaptador PrismaPg
- next-intl v4.8.3 (i18n por cookie)
- NextAuth v4 (JWT)

## Reglas críticas

### Prisma
- Los imports de Prisma deben ser desde `@/app/generated/prisma/client`, NUNCA desde `@prisma/client`
- La URL de BD va en `prisma.config.ts`, NO en `schema.prisma`

### Autenticación
- Siempre verificar sesión con `getServerSession(authOptions)` en Server Components
- Las rutas de admin deben comprobar `session.user.role === "admin"`
- Las rutas premium deben comprobar `session.user.isPremium === true`

### i18n
- Usar `useTranslations()` de next-intl en Client Components
- Usar `getTranslations()` en Server Components
- NO hardcodear textos en español — usar siempre las claves de traducción de `messages/`

### Seguridad
- No exponer datos de usuario completos en APIs públicas
- Sanitizar inputs de búsqueda antes de pasarlos a Prisma
- No incluir campos sensibles (password, tokens) en respuestas JSON

### Estilo
- Color primario: `#f97316` (orange-500)
- Usar clases de Tailwind v4, no CSS inline
- Componentes con border-radius `rounded-2xl`
- Fondo general: `bg-slate-50`

### General
- No usar `any` en TypeScript
- Preferir Server Components cuando sea posible
- Las API routes deben devolver errores con el formato `{ error: string }`
