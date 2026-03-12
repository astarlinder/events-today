# Events Today — Estado del Proyecto
**Última actualización:** 10 de marzo de 2026

---

## ¿Qué es este proyecto?

Agenda de eventos de Mallorca orientada a turistas (EN/DE) y residentes (ES).
Migración completa de una web PHP legacy a **Next.js 16** con diseño profesional.

- **Proyecto original:** `C:\Users\Marco\Desktop\proyecto\Events Today\` (PHP + MySQL)
- **Nueva versión:** `C:\Users\Marco\Desktop\proyecto\events-today\`

---

## Stack tecnológico

| Capa         | Tecnología                          |
|--------------|-------------------------------------|
| Framework    | Next.js 16 (App Router)             |
| Frontend     | React 19 + Tailwind CSS v4          |
| Base datos   | PostgreSQL (Supabase)               |
| ORM          | Prisma 7                            |
| Auth         | NextAuth v4 (JWT)                   |
| Contraseñas  | bcryptjs (salt 12)                  |
| i18n         | next-intl v4.8.3 (cookie-based)     |
| Traducción   | MyMemory API (gratuita, sin key)    |
| Fuente       | Plus Jakarta Sans (Google Fonts)    |
| Deploy       | Vercel + Supabase                   |

---

## Estado actual: EN DESARROLLO ACTIVO ✅

La app está **100% funcional y compila sin errores**.
Supabase conectado con datos de prueba. i18n completo en ES/EN/DE.

---

## Pasos para arrancar

```bash
cd "C:\Users\Marco\Desktop\proyecto\events-today"
npm run dev
```
Abre [http://localhost:3000](http://localhost:3000)

> Si Supabase está pausado (pausa tras 1 semana sin uso):
> supabase.com → tu proyecto → "Restore project" → esperar 2 min.

### Recargar datos de prueba
```bash
npx tsx prisma/seed.ts
```

### Credenciales de prueba
| Usuario | Contraseña | Rol   | Premium |
|---------|-----------|-------|---------|
| adm     | 123456    | ADMIN | No      |
| SALVA   | 1234      | USER  | Sí      |
| pepe    | 123456    | USER  | No      |

---

## Estructura de archivos

```
events-today/
│
├── app/
│   ├── page.tsx                      ← Landing con datos reales de BD + i18n completo
│   ├── layout.tsx                    ← Layout raíz: NextIntlClientProvider + Jakarta Sans
│   ├── globals.css                   ← Animaciones, skeleton, glass, badges, btn-primary
│   ├── providers.tsx                 ← SessionProvider de NextAuth
│   │
│   ├── (auth)/
│   │   ├── login/page.tsx            ← Login split-screen con Suspense
│   │   └── register/page.tsx         ← Registro split-screen
│   │
│   ├── (main)/
│   │   ├── busqueda/
│   │   │   ├── page.tsx              ← Búsqueda con filtros, skeleton, grid 4 cols, i18n
│   │   │   └── layout.tsx            ← Metadata estática para /busqueda
│   │   ├── eventos/[id]/page.tsx     ← Detalle evento: SEO dinámico, traducción automática
│   │   ├── premium/page.tsx          ← Comparativa planes + CTA
│   │   └── admin/
│   │       ├── page.tsx              ← Dashboard admin: stats + tabla usuarios
│   │       └── eventos/page.tsx      ← Crear/eliminar eventos (solo ADMIN)
│   │
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts  ← NextAuth handler
│   │   ├── eventos/route.ts             ← GET (filtrar) + POST (crear, solo ADMIN, Zod)
│   │   ├── eventos/[id]/route.ts        ← DELETE (solo ADMIN)
│   │   ├── premium/route.ts             ← POST (activar premium, solo ADMIN)
│   │   ├── pueblos/route.ts             ← GET lista pueblos
│   │   ├── register/route.ts            ← POST registro (Zod: DNI, email, longitudes)
│   │   ├── lang/route.ts                ← POST cambiar idioma (cookie locale)
│   │   └── translate/route.ts           ← POST traducir texto (MyMemory API)
│   │
│   └── generated/prisma/             ← Cliente Prisma 7 autogenerado (NO editar)
│
├── components/
│   ├── NavBar.tsx              ← Sticky, blur, LangSwitcher, badge premium, avatar
│   ├── EventCard.tsx           ← Gradiente por categoría, imagen externa o emoji placeholder
│   ├── ShareButton.tsx         ← Desktop sidebar + mobile sticky (WhatsApp + copy link)
│   ├── TranslateableContent.tsx← Auto-traduce descripción al montar si locale ≠ es
│   ├── LangSwitcher.tsx        ← 3 banderas (🇪🇸🇬🇧🇩🇪), llama /api/lang
│   └── PremiumBanner.tsx       ← Banner para usuarios no-premium
│
├── lib/
│   ├── prisma.ts               ← Cliente Prisma singleton con adapter PrismaPg
│   ├── auth.ts                 ← NextAuth: CredentialsProvider + JWT con role/premium/id
│   ├── rateLimit.ts            ← Rate limiter in-memory (Map), edge-compatible
│   └── logger.ts               ← Logger estructurado JSON (INFO/WARN/ERROR) para Vercel
│
├── i18n/
│   └── request.ts              ← Config next-intl: lee cookie locale, fallback 'es'
│
├── messages/
│   ├── es.json                 ← Traducciones español (completo)
│   ├── en.json                 ← Traducciones inglés (completo)
│   └── de.json                 ← Traducciones alemán (completo)
│
├── prisma/
│   ├── schema.prisma           ← Modelos: Usuario, Evento, Pueblo + enums Role/Categoria
│   ├── seed.ts                 ← 5 pueblos + usuarios + eventos de prueba
│   └── migrations/             ← Migraciones aplicadas (incluye enum Categoria actualizado)
│
├── scripts/
│   └── scrapeEventos.ts        ← Scraper Eventbrite: upsert por URL, 8 categorías
│
├── middleware.ts               ← Auth + rate limiting login/register + redirect admin
├── prisma.config.ts            ← Config Prisma 7: datasource URL + migrations path
├── next.config.ts              ← Security headers (CSP, HSTS...) + next-intl + remotePatterns
├── .env.local                  ← Variables de entorno
└── public/img/                 ← Imágenes del proyecto
    ├── desktop/                ← Fondos (busc.jpg, p1.jpg...)
    └── eventos/                ← Fotos de eventos locales
```

---

## Modelos de base de datos

### Usuario
```
id, dni (único), nombre (único), apellidos, email (único),
password (bcrypt salt 12), premium (bool), role (USER/ADMIN), createdAt
```

### Evento
```
id, titulo, foto (URL externa o ruta local), descripcion, precio, hora, fecha,
categoria (MUSICA/GASTRONOMIA/CULTURA/MERCADILLOS/OCIO_NOCTURNO/DEPORTES/FAMILIA/OTROS),
llegar (URL Eventbrite), isPremium (bool), puebloId (FK)
```

### Pueblo
```
id, nombre
Datos: 1=Palma, 2=Llucmajor, 3=Inca, 4=Andratx, 5=Sóller
```

---

## Seguridad implementada

| Amenaza                  | Solución                                          |
|--------------------------|---------------------------------------------------|
| SQL Injection            | Prisma ORM — queries parametrizadas               |
| Passwords texto plano    | bcryptjs, salt 12                                 |
| Sin control de acceso    | Middleware NextAuth + RBAC (role)                 |
| XSS                      | React escapa HTML automáticamente                 |
| CSRF                     | NextAuth incluye protección CSRF                  |
| Clickjacking             | X-Frame-Options: SAMEORIGIN                       |
| MIME sniffing            | X-Content-Type-Options: nosniff                   |
| Código inyectado         | CSP (Content-Security-Policy)                     |
| Sin HTTPS forzado        | HSTS: max-age=63072000                            |
| Brute force login        | Rate limit: 10 intentos / 15 min por IP           |
| Spam registro            | Rate limit: 5 registros / hora por IP             |
| Abuso APIs               | Rate limit: 50 req / min por IP                   |
| Validación inputs        | Zod en POST /api/eventos y POST /api/register     |
| /api/premium abierta     | ✅ Corregido: ahora solo ADMIN puede activar       |

---

## Funcionalidades implementadas

### Core
- [x] Landing page con datos reales de BD (stats, eventos hoy, finde)
- [x] Login / Registro con validación Zod
- [x] Autenticación JWT (NextAuth) con role y premium en token
- [x] Búsqueda de eventos con filtros (pueblo, categoría, fecha)
- [x] Filtros rápidos: Hoy / Mañana / Este finde / Fecha personalizada
- [x] Filtro premium (usuarios free solo ven eventos públicos)
- [x] Descuentos aleatorios (10-30%) para usuarios premium
- [x] Página de detalle de evento con SEO dinámico (OpenGraph + Twitter Card)
- [x] Panel admin: tabla usuarios + stats
- [x] Panel admin: crear y eliminar eventos
- [x] Rutas protegidas por middleware con rate limiting
- [x] Skeleton loading en búsqueda

### Diseño / UX
- [x] Diseño responsive (mobile, tablet, desktop)
- [x] Gradiente por categoría en cards (8 categorías con colores únicos)
- [x] Imágenes externas (Eventbrite) con fallback emoji por categoría
- [x] Botón compartir: WhatsApp + copiar enlace (desktop sidebar + mobile sticky)

### i18n / Traducción
- [x] Multi-idioma completo ES / EN / DE (next-intl, cookie-based)
- [x] LangSwitcher con banderas en NavBar
- [x] Todas las páginas traducidas: landing, búsqueda, detalle, cards, share
- [x] Traducción automática de descripciones de eventos (MyMemory API)
- [x] Toggle "ver original / ver traducción" en detalle del evento

### Seguridad
- [x] Security headers (CSP, HSTS, X-Frame-Options, etc.)
- [x] Rate limiting en middleware y APIs
- [x] Validación Zod en endpoints críticos
- [x] Logger estructurado para Vercel Logs
- [x] /api/premium solo ADMIN (vulnerabilidad corregida)

---

## Pendiente / Roadmap

- [ ] **Deploy en Vercel** (`vercel --prod`)
- [ ] Scraper con datos reales (InfoMallorca + Eventbrite API)
- [ ] Editar eventos desde /admin/eventos (ahora solo crear/borrar)
- [ ] Perfil de usuario (cambiar contraseña, ver datos)
- [ ] Búsqueda por texto libre
- [ ] Paginación o scroll infinito
- [ ] Integrar Stripe real para pago premium
- [ ] Tests (Jest + Testing Library)
- [ ] `next/image` optimizado en EventCard (actualmente `<img>`)

---

## Comandos útiles

```bash
# Arrancar en desarrollo
npm run dev

# Ver/editar datos en interfaz visual
npx prisma studio

# Regenerar cliente Prisma (si cambias schema.prisma)
npx prisma generate

# Crear migración nueva
npx prisma migrate dev --name nombre_cambio

# Recargar datos de prueba
npx tsx prisma/seed.ts

# Ejecutar scraper
npx tsx scripts/scrapeEventos.ts

# Build de producción
npx next build

# TypeScript check
npx tsc --noEmit
```

---

## Notas técnicas importantes

### Supabase
- Usar **Session Pooler** (no Direct Connection) — red doméstica es IPv4
- Host: `aws-1-eu-west-1.pooler.supabase.com:5432`
- Punto y coma en password → `%3B` en la URL
- Plan free pausa tras 1 semana sin uso

### Prisma 7
- `url` va en `prisma.config.ts`, NO en `schema.prisma`
- Imports desde `@/app/generated/prisma/client`
- Requiere `PrismaPg` de `@prisma/adapter-pg`
- Seed: `npx tsx prisma/seed.ts` (no ts-node)

### Next.js 16
- `params` en rutas dinámicas son async (`await params`)
- `useSearchParams()` requiere `<Suspense>`

### next-intl (i18n)
- Sin restructurar rutas a `/[locale]/...` — usa cookie `locale`
- Config: `i18n/request.ts` → lee cookie, fallback 'es'
- Server: `getTranslations()` + `getLocale()` desde `next-intl/server`
- Client: `useTranslations()` desde `next-intl`
- Cambiar idioma: POST `/api/lang` → setea cookie → `router.refresh()`

### NextAuth v4
- Handler en `app/api/auth/[...nextauth]/route.ts`
- Server Components: `getServerSession(authOptions)`
- Client Components: `useSession()` del `SessionProvider`
- JWT actualización premium: `trigger === 'update'` manejado en `lib/auth.ts`
