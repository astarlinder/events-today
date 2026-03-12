# Events Today — Agenda de Mallorca

Plataforma de eventos para Mallorca orientada a turistas (EN/DE) y residentes (ES).
Migración completa de PHP legacy a **Next.js 16** con multi-idioma, seguridad y traducción automática.

---

## Inicio rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar entorno
cp .env.example .env.local
# Editar .env.local con tus credenciales de Supabase

# 3. Preparar base de datos
npx prisma generate
npx tsx prisma/seed.ts

# 4. Arrancar
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

> Si Supabase está pausado (plan free pausa tras 1 semana): supabase.com → Restore project → esperar 2 min.

---

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 (App Router) |
| Frontend | React 19 + Tailwind CSS v4 |
| Base de datos | PostgreSQL (Supabase) |
| ORM | Prisma 7 |
| Auth | NextAuth v4 (JWT) |
| i18n | next-intl v4.8.3 (ES / EN / DE) |
| Traducción | MyMemory API (gratuita) |
| Deploy | Vercel |

---

## Documentación

| Documento | Contenido |
|-----------|-----------|
| [PRODUCTO.md](documentacion/PRODUCTO.md) | Personas, sitemap, historias de usuario, reglas de negocio |
| [ESTADO_PROYECTO.md](documentacion/ESTADO_PROYECTO.md) | Estado actual, funcionalidades, roadmap |
| [ARQUITECTURA.md](documentacion/ARQUITECTURA.md) | Capas del sistema, flujos de datos, seguridad |
| [ADR.md](documentacion/ADR.md) | Por qué se tomaron las decisiones arquitectónicas clave |
| [API_REFERENCE.md](documentacion/API_REFERENCE.md) | Todos los endpoints internos |
| [COMPONENTES.md](documentacion/COMPONENTES.md) | Props y uso de cada componente React |
| [TRADUCCIONES.md](documentacion/TRADUCCIONES.md) | Sistema i18n, cómo añadir claves e idiomas |
| [DISEÑO.md](documentacion/DISEÑO.md) | Colores, tipografía, gradientes, patrones UI |
| [SCRAPER_GUIDE.md](documentacion/SCRAPER_GUIDE.md) | Fuentes de datos, ETL, automatización |
| [MANTENIMIENTO.md](documentacion/MANTENIMIENTO.md) | Qué hacer cuando algo falla, logs, recuperación |
| [MEJORAS.md](documentacion/MEJORAS.md) | Bugs conocidos y roadmap |
| [CONEXION.md](documentacion/CONEXION.md) | Configuración de Supabase |
| [DEPLOY.md](documentacion/DEPLOY.md) | Deploy en Vercel paso a paso |
| [.env.example](.env.example) | Variables de entorno necesarias |

---

## Credenciales de prueba

| Usuario | Contraseña | Rol | Premium |
|---------|-----------|-----|---------|
| adm | 123456 | ADMIN | No |
| SALVA | 1234 | USER | Sí |
| pepe | 123456 | USER | No |

---

## Comandos útiles

```bash
npm run dev                        # Desarrollo
npx next build                     # Build producción
npx prisma studio                  # Ver/editar BD visualmente
npx tsx prisma/seed.ts             # Recargar datos de prueba
npx tsx scripts/scrapeEventos.ts   # Ejecutar scraper
npx tsc --noEmit                   # Comprobar TypeScript
```
