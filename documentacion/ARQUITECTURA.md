# Arquitectura del Sistema — Events Today
**Última actualización:** 10 de marzo de 2026

---

## 1. Stack Tecnológico

| Capa          | Tecnología                      | Razón                                              |
|:--------------|:--------------------------------|:---------------------------------------------------|
| Framework     | Next.js 16 (App Router)         | RSC, SEO, rutas protegidas, API Routes integradas  |
| Frontend      | React 19 + Tailwind CSS v4      | Componentes server/client, estilos utility-first   |
| Base de Datos | PostgreSQL (Supabase)           | Fiabilidad, escalado, plan gratuito con pooling    |
| ORM           | Prisma 7                        | Type-safe, previene SQL injection, migraciones     |
| Auth          | NextAuth v4 (JWT)               | Estándar Next.js, RBAC, protección CSRF incluida   |
| i18n          | next-intl v4.8.3                | Traducciones ICU, cookie-based sin restructurar rutas |
| Traducción    | MyMemory API (externa, gratuita)| Sin API key, 5000 chars/req, cacheable             |
| Seguridad     | Headers HTTP + Rate Limiting    | CSP, HSTS, X-Frame-Options, limits en-memory       |

---

## 2. Mapa de Capas

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTE (Browser)                     │
│  React Client Components: NavBar, EventCard, BusquedaPage   │
│  LangSwitcher → POST /api/lang → cookie locale              │
│  TranslateableContent → POST /api/translate → MyMemory      │
└───────────────────────┬─────────────────────────────────────┘
                        │ HTTP / RSC streaming
┌───────────────────────▼─────────────────────────────────────┐
│                    SERVIDOR (Next.js / Vercel)               │
│                                                              │
│  middleware.ts                                               │
│  ├── Rate limiting (login: 10/15min, register: 5/h)         │
│  ├── Auth check → redirect /login si no autenticado         │
│  └── Admin check → redirect /busqueda si no es ADMIN        │
│                                                              │
│  Server Components (RSC)                                     │
│  ├── app/page.tsx         → getTranslations + prisma        │
│  ├── eventos/[id]/page.tsx→ getTranslations + prisma + SEO  │
│  └── admin/page.tsx       → prisma stats                    │
│                                                              │
│  API Routes (/api/*)                                         │
│  ├── Rate limiting (50 req/min/IP via lib/rateLimit.ts)     │
│  ├── Zod validation (eventos POST, register POST)           │
│  └── Auth checks (getToken / getServerSession)              │
└───────────────────────┬─────────────────────────────────────┘
                        │ Prisma 7 + PrismaPg adapter
┌───────────────────────▼─────────────────────────────────────┐
│                BASE DE DATOS (Supabase PostgreSQL)           │
│  Session Pooler — aws-1-eu-west-1.pooler.supabase.com:5432  │
│  Tablas: Usuario, Evento, Pueblo                             │
│  Enums: Role (USER/ADMIN), Categoria (8 valores)            │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Sistema i18n (Multi-idioma)

### Estrategia: Cookie-based sin restructurar rutas

En lugar de usar el patrón `/[locale]/ruta`, se usa una cookie `locale` para no romper las rutas existentes ni el middleware de auth.

```
Usuario cambia idioma
  → LangSwitcher llama POST /api/lang { locale: 'en' }
  → API setea cookie: locale=en; Max-Age=31536000
  → router.refresh() → Next.js re-renderiza en servidor
  → i18n/request.ts lee cookie → carga messages/en.json
  → NextIntlClientProvider provee traducciones a todos los componentes
```

### Archivos clave
| Archivo | Rol |
|---------|-----|
| `i18n/request.ts` | Lee cookie `locale`, fallback 'es', carga mensajes |
| `messages/{es,en,de}.json` | Traducciones ICU completas |
| `app/layout.tsx` | `NextIntlClientProvider` envuelve toda la app |
| `next.config.ts` | `createNextIntlPlugin` wrappea la config |

### Namespaces de traducción
- `nav` — Navegación
- `hero` — Landing hero
- `stats` — Estadísticas landing
- `categories` — Nombres de categorías
- `sections` — Títulos de secciones landing
- `premium_cta` — CTA Premium
- `search_page` — Página de búsqueda completa
- `event_detail` — Página de detalle de evento + share + translate
- `common` — Textos reutilizables

---

## 4. Flujo de Datos

### A. Scraping → BD
```
scripts/scrapeEventos.ts
  → Eventbrite API (GET /v3/events/search/, geo Palma 20km)
  → CATEGORY_MAP (keywords → enum Categoria)
  → prisma.evento.upsert() por URL (evita duplicados y pérdida de datos)
  → Limpieza de eventos stale (no vistos en scraping)
```

### B. Carga de página (Server Component)
```
Request → middleware.ts (auth + rate limit)
  → RSC (ej: eventos/[id]/page.tsx)
  → prisma.evento.findUnique() — consulta directa a BD
  → getTranslations() + getLocale() — textos en idioma del usuario
  → HTML renderizado en servidor → enviado al cliente
```

### C. Búsqueda (Client Component + API)
```
BusquedaPage (client)
  → Usuario configura filtros → click Buscar
  → fetch('/api/eventos?puebloId=1&categoria=MUSICA&...')
  → API valida auth + aplica filtros Prisma
  → Devuelve JSON → EventCard renderiza resultados
```

### D. Traducción automática
```
eventos/[id]/page.tsx (server) pasa locale al cliente
  → TranslateableContent monta (useEffect)
  → Si locale ≠ 'es': fetch('/api/translate', { text, target })
  → API llama MyMemory (es|en o es|de)
  → Respuesta cacheada 24h en edge
  → Componente muestra texto traducido + toggle "ver original"
```

---

## 5. Seguridad y Control de Acceso

### Middleware (`middleware.ts`)
- Rate limiting por IP (Map en memoria, compatible con Edge)
- Rutas protegidas: `/busqueda`, `/premium`, `/admin`, `/eventos/*`
- `/admin/*` solo accesible si `role === ADMIN`

### RBAC
| Role  | Acceso |
|-------|--------|
| Sin auth | Solo `/`, `/login`, `/register` |
| USER  | `/busqueda`, `/premium`, `/eventos/[id]` |
| ADMIN | Todo lo anterior + `/admin`, crear/borrar eventos, activar premium |

### Premium Logic
| Tipo evento | USER free | USER premium |
|-------------|-----------|--------------|
| `isPremium: false` | ✅ Acceso completo | ✅ Acceso completo |
| `isPremium: true`  | 🔒 Descripción truncada, sidebar bloqueado | ✅ Acceso + descuento (10–30%) |

### Headers HTTP (`next.config.ts`)
```
Content-Security-Policy    → Whitelist scripts, estilos, imágenes
X-Frame-Options            → SAMEORIGIN (anti-clickjacking)
X-Content-Type-Options     → nosniff
Referrer-Policy            → strict-origin-when-cross-origin
Strict-Transport-Security  → max-age=63072000 (2 años, HTTPS forzado)
Permissions-Policy         → camera=(), microphone=(), geolocation=()
```

---

## 6. SEO

### Metadata dinámica por evento (`generateMetadata`)
- Title: `{titulo} en {pueblo} — Events Today Mallorca`
- Description: primeros 155 chars de la descripción
- OpenGraph: título, descripción, imagen del evento
- Twitter Card: `summary_large_image`

### Metadata estática
- Landing (`app/page.tsx`): título y descripción general
- Búsqueda (`busqueda/layout.tsx`): metadata para la página de resultados

---

## 7. Estructura ORM (Prisma 7)

```
prisma.config.ts   ← datasource URL (desde .env.local)
schema.prisma      ← Modelos y enums (SIN url aquí)
app/generated/     ← Cliente generado (no editar manualmente)
lib/prisma.ts      ← Singleton con PrismaPg adapter
```

> El cliente se genera en `app/generated/` para evitar conflictos de caché en Vercel Edge.

---

*Ver `API_REFERENCE.md` para detalle de endpoints. Ver `CONEXION.md` para variables de entorno.*
