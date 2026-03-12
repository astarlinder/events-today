# ADR — Architecture Decision Records
**Events Today | Última actualización:** 10 de marzo de 2026

Registro de las decisiones arquitectónicas importantes: qué se eligió, por qué, y qué alternativas se descartaron.

---

## ADR-001 — Next.js 16 como framework principal

**Estado:** Adoptado

**Contexto:**
Migración de un proyecto PHP legacy. Se necesita SEO, SSR para páginas de eventos, API Routes integradas y un ecosistema moderno.

**Decisión:** Next.js 16 con App Router.

**Razones:**
- SSR nativo para SEO en páginas de detalle de evento (`generateMetadata`)
- API Routes eliminan la necesidad de un backend separado
- App Router permite mezclar Server y Client Components por página
- Ecosistema maduro con NextAuth, next-intl, Prisma — todos con soporte oficial para Next.js

**Alternativas descartadas:**
- **Remix:** Menor ecosistema, menos documentación para el stack elegido
- **Express + React SPA:** Requeriría mantener dos proyectos; sin SSR por defecto
- **PHP (mantener el original):** Sin tipado, sin componentes, arquitectura insegura (SQL injection detectado)

---

## ADR-002 — Supabase + Prisma 7 como capa de datos

**Estado:** Adoptado

**Contexto:**
Necesitamos una base de datos PostgreSQL accesible desde Vercel (entorno serverless) con una capa ORM que prevenga SQL injection y proporcione tipado fuerte.

**Decisión:** Supabase (PostgreSQL gestionado) + Prisma 7 con adaptador `PrismaPg`.

**Razones:**
- Supabase tiene plan gratuito generoso y Session/Transaction Pooler para serverless
- Prisma 7 genera tipos TypeScript desde el schema — errores en compilación, no en producción
- El adaptador `PrismaPg` está optimizado para conexiones cortas (Vercel Edge)
- Supabase incluye panel visual para gestionar datos sin herramientas extra

**Alternativas descartadas:**
- **PlanetScale (MySQL):** Sin soporte de enums nativos, no es PostgreSQL
- **Railway:** Menos conocido, precio variable
- **Prisma con `DATABASE_URL` directa:** Incompatible con conexiones Vercel serverless sin pooler

**Nota importante:**
En Prisma 7, la `DATABASE_URL` va en `prisma.config.ts`, NO en `schema.prisma`. Los imports son desde `@/app/generated/prisma/client`.

---

## ADR-003 — NextAuth v4 con JWT (sin sesiones en BD)

**Estado:** Adoptado

**Contexto:**
Necesitamos autenticación con roles (USER/ADMIN) y un flag de premium en la sesión, accesible tanto en Server como Client Components.

**Decisión:** NextAuth v4 con estrategia JWT y `CredentialsProvider`.

**Razones:**
- JWT no requiere tabla de sesiones en BD — reduce queries en cada request
- `role` y `premium` se incluyen directamente en el token, accesibles sin query adicional
- Compatible con Vercel Edge (sin estado de servidor)
- CredentialsProvider permite validar contra nuestra propia tabla de usuarios con bcrypt

**Alternativas descartadas:**
- **Sesiones en BD (database strategy):** Requiere query a BD en cada petición para verificar sesión
- **Auth0 / Clerk:** Servicios externos con coste, menor control sobre el flujo
- **Lucia Auth:** Menos maduro, menor comunidad

**Consideración:**
Al actualizar `premium` en BD, hay que llamar a `update()` de NextAuth Y manejar `trigger === 'update'` en el JWT callback para que el token se refresque sin logout.

---

## ADR-004 — i18n con cookie (sin restructurar rutas a /[locale]/)

**Estado:** Adoptado

**Contexto:**
La app necesita soporte para ES/EN/DE. El patrón estándar de next-intl es `/[locale]/ruta`. Sin embargo, ya tenemos toda la estructura de rutas construida y el middleware de auth configurado.

**Decisión:** Cookie-based locale con next-intl, sin prefijo en las URLs.

**Razones:**
- Restructurar a `/[locale]/` requeriría mover todos los archivos, reescribir el middleware y actualizar todos los `Link` y `redirect`
- Las URLs sin locale (`/busqueda`) son más limpias y fáciles de compartir
- Los bots de SEO ven el contenido en el idioma del servidor (español por defecto), que es el idioma del contenido
- El cambio de idioma es inmediato via `router.refresh()` sin cambiar la URL

**Alternativas descartadas:**
- **`/[locale]/ruta`:** Restructuración demasiado costosa en esta fase del proyecto
- **Query param `?lang=en`:** Menos elegante, no estándar
- **Accept-Language header:** No permite al usuario elegir explícitamente su idioma

**Limitación aceptada:**
Las URLs no incluyen el idioma, por lo que no son directamente SEO-indexables por idioma. Para el MVP esto es aceptable.

---

## ADR-005 — MyMemory API para traducción automática de eventos

**Estado:** Adoptado

**Contexto:**
Los eventos se almacenan en español. Los turistas (EN/DE) necesitan entender las descripciones sin salir de la app.

**Decisión:** MyMemory API gratuita, llamada on-demand al abrir un evento, con caché de 24h.

**Razones:**
- Completamente gratuita sin API key (hasta ~5000 palabras/día)
- No requiere tarjeta de crédito ni configuración
- La caché de 24h en Next.js edge elimina llamadas repetidas al mismo texto
- On-demand (solo se traduce cuando el usuario abre el evento) → sin coste en eventos no visitados

**Alternativas descartadas:**
- **DeepL API:** Mejor calidad, pero requiere tarjeta y tiene límite en el plan free
- **Google Translate API:** De pago, requiere proyecto GCP
- **Traducir en el scraper y guardar en BD:** Requiere migración de schema (campos `_en`, `_de`), más complejo, mayor consumo de API durante el scraping
- **Sin traducción:** Experiencia pobre para turistas no hispanohablantes

**Limitación aceptada:**
Calidad de traducción inferior a DeepL/Google. Aceptable para descripciones de eventos informales.

---

## ADR-006 — Rate limiting in-memory (sin Redis)

**Estado:** Adoptado

**Contexto:**
Necesitamos proteger los endpoints de login y registro contra brute force y spam.

**Decisión:** Rate limiter basado en `Map` en memoria del proceso Node.js (`lib/rateLimit.ts`).

**Razones:**
- Sin dependencias externas ni coste adicional
- Suficiente para el volumen actual (app pequeña, un solo servidor)
- Implementación en minutos vs configurar Redis
- Compatible con el middleware de Next.js (Edge-compatible)

**Alternativas descartadas:**
- **Redis (Upstash):** Necesario para múltiples instancias, innecesario ahora
- **Vercel KV:** Coste adicional, overkill para el MVP
- **Sin rate limiting:** Riesgo real de brute force en login

**Limitación aceptada:**
El rate limit se resetea si el proceso se reinicia (Vercel cold starts). En producción con múltiples instancias Vercel, el límite no se comparte entre instancias. Suficiente para el MVP; migrar a Redis si escala.

---

## ADR-007 — Upsert por URL en el scraper (sin deleteMany + create)

**Estado:** Adoptado

**Contexto:**
El scraper original usaba `deleteMany()` + `create()`. Si el scraper fallaba a mitad, la BD quedaba vacía.

**Decisión:** Upsert individual por URL del evento (`findFirst` + `update` o `create`).

**Razones:**
- Si el scraper falla en el evento 30 de 50, los primeros 29 permanecen en BD
- Los usuarios no ven la app vacía durante un fallo parcial
- Permite actualizar campos de eventos existentes sin perder el `id` (los favoritos/links no se rompen)

**Alternativas descartadas:**
- **`deleteMany` + `createMany`:** Todo o nada. Un fallo deja la BD vacía
- **`prisma.evento.upsert()` con `where: { url }`:** Requeriría campo `url` como `@unique` en el schema. Optamos por `findFirst` para no modificar el schema actual

---

## ADR-008 — SVG inline en lugar de librería de iconos

**Estado:** Adoptado

**Contexto:**
El diseño inicial mencionaba Lucide React, pero en la implementación se optó por SVG inline.

**Decisión:** SVG inline directamente en los componentes.

**Razones:**
- Sin dependencia externa (Lucide añade ~50KB al bundle)
- Control total sobre `strokeWidth`, `className`, tamaño
- Los iconos usados son estándar (calendar, clock, mappin, share) y no cambian
- Los emojis como 🎵🍴🏛️ actúan como iconos visuales de categorías sin necesidad de SVG

**Alternativas descartadas:**
- **Lucide React:** Dependencia innecesaria dado el uso limitado de iconos
- **Heroicons:** Idem
- **Font Awesome:** Demasiado pesado para un uso tan limitado
