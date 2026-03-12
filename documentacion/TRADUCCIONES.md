# Guía de Traducciones — Events Today
**Última actualización:** 10 de marzo de 2026

---

## Cómo funciona el sistema i18n

El proyecto usa **next-intl v4.8.3** con una estrategia de **cookie-based locale** para no tener que reestructurar las rutas a `/[locale]/ruta`.

```
Usuario cambia idioma (LangSwitcher)
  → POST /api/lang { locale: 'en' }
  → Cookie: locale=en (1 año de expiración)
  → router.refresh()
  → i18n/request.ts lee la cookie → carga messages/en.json
  → NextIntlClientProvider provee traducciones a toda la app
```

**Idiomas disponibles:** `es` (español), `en` (inglés), `de` (alemán)
**Fallback:** `es` si la cookie no existe

---

## Archivos del sistema i18n

| Archivo | Rol |
|---------|-----|
| `i18n/request.ts` | Config de next-intl: lee cookie `locale`, fallback 'es' |
| `messages/es.json` | Traducciones en español |
| `messages/en.json` | Traducciones en inglés |
| `messages/de.json` | Traducciones en alemán |
| `app/layout.tsx` | `NextIntlClientProvider` envuelve toda la app |
| `next.config.ts` | `createNextIntlPlugin` wrappea la config de Next.js |
| `app/api/lang/route.ts` | Endpoint que setea la cookie de idioma |
| `components/LangSwitcher.tsx` | Botones de banderas que llaman a /api/lang |

---

## Namespaces y claves disponibles

### `nav`
Navegación principal.
```json
"login", "register", "logout", "search", "profile", "premium", "admin"
```

### `hero`
Sección hero de la landing.
```json
"badge", "title", "subtitle", "description", "cta_primary", "cta_secondary", "scroll"
```

### `stats`
Estadísticas en la landing.
```json
"events", "towns", "languages", "premium_price"
```

### `categories`
Nombres de las 8 categorías de eventos.
```json
"title", "subtitle",
"MUSICA", "GASTRONOMIA", "CULTURA", "MERCADILLOS",
"OCIO_NOCTURNO", "DEPORTES", "FAMILIA", "OTROS"
```

### `sections`
Títulos de secciones de la landing.
```json
"today_label", "today_title", "weekend_label", "weekend_title", "see_all"
```

### `premium_cta`
Bloque CTA de Premium.
```json
"label", "title", "description", "button"
```

### `search_page`
Página de búsqueda completa (`/busqueda`).
```json
"title", "subtitle", "category_label", "date_label", "town_label",
"all_towns", "search_button", "searching",
"today", "tomorrow", "weekend",
"results", "results_plural",
"no_results", "no_results_title", "no_results_sub",
"clear_filters", "discover_title", "discover_sub"
```

### `event_detail`
Página de detalle de evento (`/eventos/[id]`) + share + traducción.
```json
"back", "description", "date", "time", "place", "price", "category",
"go_eventbrite",
"locked_title", "locked_desc", "locked_cta",
"share_label", "share_whatsapp", "share_copy", "share_copied", "share_message",
"translate", "show_original", "translating", "translated_note", "translate_error"
```

### `common`
Textos reutilizables en múltiples componentes.
```json
"free", "premium_badge", "confirm_date"
```

---

## Cómo usar traducciones en el código

### En Server Components (páginas .tsx sin 'use client')
```tsx
import { getTranslations, getLocale } from 'next-intl/server'

export default async function MiPagina() {
  const t = await getTranslations('search_page')
  const locale = await getLocale()

  return <h1>{t('title')}</h1>
}
```

### En Client Components ('use client')
```tsx
'use client'
import { useTranslations } from 'next-intl'

export default function MiComponente() {
  const t = useTranslations('search_page')
  return <h1>{t('title')}</h1>
}
```

### Variables en traducciones (formato ICU)
```tsx
// En messages/es.json:
// "results_plural": "{count} eventos encontrados"

t('results_plural', { count: 42 })
// → "42 eventos encontrados"
```

### Variables en el mensaje de WhatsApp
```tsx
// En messages/es.json:
// "share_message": "¡Mira este planazo! 🌴\n*{titulo}*\n📅 {fecha}\n🔗 {url}"

t('share_message', { titulo: 'Jazz Festival', fecha: '12 mar', precio: 'Gratis', url: '...' })
```

---

## Cómo añadir una nueva clave de traducción

1. **Añadir la clave en los 3 archivos** (siempre los 3, nunca solo uno):

```json
// messages/es.json
"search_page": {
  ...
  "nueva_clave": "Texto en español"
}

// messages/en.json
"search_page": {
  ...
  "nueva_clave": "Text in English"
}

// messages/de.json
"search_page": {
  ...
  "nueva_clave": "Text auf Deutsch"
}
```

2. **Usar la clave en el componente:**
```tsx
const t = useTranslations('search_page')
<p>{t('nueva_clave')}</p>
```

---

## Cómo añadir un nuevo namespace

Si creas una sección nueva que necesita su propio grupo de traducciones:

1. Añadir el namespace en los 3 `messages/*.json`:
```json
{
  "mi_seccion": {
    "titulo": "Mi sección",
    "boton": "Hacer algo"
  }
}
```

2. Usar en el componente:
```tsx
const t = useTranslations('mi_seccion')
```

---

## Cómo añadir un nuevo idioma (ej: francés)

1. **Crear `messages/fr.json`** copiando la estructura de `es.json` y traduciendo todos los valores.

2. **Actualizar `components/LangSwitcher.tsx`:**
```tsx
const FLAGS: Record<string, string> = { es: '🇪🇸', en: '🇬🇧', de: '🇩🇪', fr: '🇫🇷' }
const LANGS = ['es', 'en', 'de', 'fr'] as const
```

3. **Actualizar `app/api/lang/route.ts`** — añadir `'fr'` a la lista de locales válidos:
```ts
if (!['es', 'en', 'de', 'fr'].includes(locale)) { ... }
```

4. **Actualizar `app/api/translate/route.ts`** — añadir `'fr'` a los targets válidos:
```ts
if (!['en', 'de', 'fr'].includes(target)) { ... }
```

5. **Actualizar `i18n/request.ts`** si tiene una lista explícita de locales.

---

## Traducción automática de contenido de eventos

Los eventos se almacenan en español en la BD. La descripción se traduce automáticamente al idioma activo cuando el usuario abre un evento.

**Componente:** `TranslateableContent`
**API:** `POST /api/translate` → MyMemory API (gratuita, sin key)
**Caché:** 24h en edge de Next.js

Solo funciona para `locale !== 'es'`. En español no hay botón (ya está en el idioma original).

**Limitación:** MyMemory permite ~5000 caracteres por petición en el plan gratuito. Descripciones muy largas se truncan a 4900 chars.

---

## Formato de fechas localizado

Para mostrar fechas en el idioma del usuario:

```tsx
// Server component
const locale = await getLocale()
fecha.toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' })
// es → "10 de marzo de 2026"
// en → "March 10, 2026"
// de → "10. März 2026"

// Client component (lee locale de cookie)
const locale = document.cookie.match(/locale=([^;]+)/)?.[1] ?? 'es'
fecha.toLocaleDateString(locale, { ... })
```
