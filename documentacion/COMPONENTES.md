# Guía de Componentes — Events Today
**Última actualización:** 10 de marzo de 2026

Todos los componentes están en `/components`. Algunos son Server Components, otros Client Components (`'use client'`).

---

## NavBar
**Archivo:** `components/NavBar.tsx`
**Tipo:** Client Component
**Usado en:** Todas las páginas principales (busqueda, eventos/[id], admin, premium)

### Qué hace
Barra de navegación sticky con:
- Logo "Events Today" enlazando a `/busqueda`
- Links de navegación activos (búsqueda, premium, admin)
- `LangSwitcher` con banderas de idioma
- Badge "⭐ Premium" si el usuario es premium
- Avatar con inicial del nombre
- Botón de logout

### Sin props
Lee todo de `useSession()` y `usePathname()`.

### Lógica de visibilidad
```
isPremium = true  → muestra badge Premium, oculta link "Premium" y botón "Hacerse Premium"
isAdmin = true    → muestra link "Admin"
```

---

## EventCard
**Archivo:** `components/EventCard.tsx`
**Tipo:** Client Component
**Usado en:** `busqueda/page.tsx`, `app/page.tsx` (landing)

### Props
```tsx
interface Props {
  evento: {
    id: number
    titulo: string
    foto: string | null       // URL externa (http) o ruta local
    descripcion: string
    precio: string
    hora: string
    fecha: string             // ISO date string
    categoria: string         // enum Categoria
    llegar: string | null     // URL Eventbrite
    isPremium: boolean
    pueblo: { nombre: string }
  }
  isPremiumUser: boolean
}
```

### Qué hace
- Muestra imagen del evento. Si `foto` empieza por `http` la usa directamente; si no, la trata como ruta local. Si falla o no hay imagen, muestra el emoji de la categoría sobre el gradiente de color.
- Badge de categoría con color específico (`cat-MUSICA`, `cat-GASTRONOMIA`...) y nombre traducido.
- Badge "⭐ Premium" si el evento es premium.
- Precio en overlay. Si el usuario es premium Y el evento es premium, muestra descuento aleatorio (10–30%).
- Fecha formateada, hora y pueblo.
- La card entera es un `<Link href="/eventos/{id}">`.

### Gradientes por categoría
```
MUSICA        → violeta a púrpura
GASTRONOMIA   → naranja a rojo
CULTURA       → ámbar a amarillo
MERCADILLOS   → esmeralda a teal
OCIO_NOCTURNO → rosa a rose
DEPORTES      → sky a azul
FAMILIA       → lima a verde
OTROS         → slate a slate
```

---

## LangSwitcher
**Archivo:** `components/LangSwitcher.tsx`
**Tipo:** Client Component
**Usado en:** `NavBar.tsx`, `app/page.tsx` (landing)

### Props
```tsx
interface Props {
  current: string   // locale activo: 'es' | 'en' | 'de'
}
```

### Qué hace
Muestra 3 botones de bandera (🇪🇸 🇬🇧 🇩🇪). Al pulsar uno:
1. Llama `POST /api/lang { locale }` para setear la cookie.
2. Llama `router.refresh()` para que Next.js recargue con el nuevo idioma.

El idioma activo aparece con `opacity-100 scale-110`, los demás con `opacity-40`.

---

## ShareButton
**Archivo:** `components/ShareButton.tsx`
**Tipo:** Client Component
**Usado en:** `eventos/[id]/page.tsx` (sidebar)

### Props
```tsx
interface Props {
  titulo: string   // Título del evento
  fecha: string    // Fecha ya formateada (string)
  precio: string   // Precio del evento
  url: string      // URL completa del evento para compartir
}
```

### Qué hace
Dos modos de display:

**Desktop (lg+):** Botones en el sidebar del detalle del evento.
- Botón verde WhatsApp → abre `wa.me/?text=...` con mensaje traducido
- Botón "Copiar enlace" → `navigator.clipboard.writeText(url)` → feedback "¡Copiado!" 2 segundos

**Mobile (< lg):** Botones sticky fijos abajo-derecha.
- Botón circular naranja para copiar enlace
- Píldora verde "WhatsApp" (con texto)

El mensaje de WhatsApp viene de la clave `event_detail.share_message` del sistema i18n, que incluye el emoji 🌴, título en negrita (formato WhatsApp `*texto*`), fecha, precio y URL.

---

## TranslateableContent
**Archivo:** `components/TranslateableContent.tsx`
**Tipo:** Client Component
**Usado en:** `eventos/[id]/page.tsx` (sección descripción, solo para eventos NO bloqueados)

### Props
```tsx
interface Props {
  descripcion: string   // Texto original en español
  locale: string        // Locale activo ('es' | 'en' | 'de')
}
```

### Qué hace
- Si `locale === 'es'`: renderiza el texto directamente, sin ningún elemento extra.
- Si `locale !== 'es'`: al montar el componente (`useEffect`), llama automáticamente a `POST /api/translate` para traducir la descripción.
  - Mientras carga: muestra skeleton animado de 5 líneas.
  - Al recibir traducción: muestra el texto traducido.
  - Debajo del texto: badge "✨ Auto-translated" + botón "Show original" / "Übersetzen".
  - Si la API falla: muestra el texto original + mensaje de error.

### Estado interno
```
loading    → true mientras espera respuesta de /api/translate
translated → string | null — texto traducido cacheado en memoria
showOriginal → boolean — toggle original/traducido
error      → boolean — si la petición falló
```

### Caché
La respuesta de la API se cachea 24h en el edge de Next.js. Si el mismo texto se solicita varias veces en el día, se sirve sin llamar a MyMemory. El estado del componente también actúa como caché de sesión (no repite la llamada si ya tiene el texto).

---

## PremiumBanner
**Archivo:** `components/PremiumBanner.tsx`
**Tipo:** Client o Server Component (sin hooks)
**Usado en:** `busqueda/page.tsx` (encima de los resultados)

### Sin props

### Qué hace
Banner oscuro con fondo desenfocado que invita a los usuarios free a hacerse premium. Incluye CTA con enlace a `/premium`.

Solo se muestra si `!isPremium` (la página padre decide si lo renderiza).

---

## Convenciones de uso

### Cuándo usar 'use client'
Un componente necesita `'use client'` si usa:
- Hooks de React (`useState`, `useEffect`, `useCallback`...)
- Hooks de librerías (`useSession`, `useRouter`, `useTranslations`...)
- Event handlers (`onClick`, `onChange`...)
- APIs del navegador (`document`, `navigator`, `window`...)

Si solo renderiza HTML estático o llama a Prisma/getServerSession, puede ser Server Component.

### Pasar locale al cliente
Los Server Components obtienen el locale con `await getLocale()` y lo pasan como prop a los Client Components que lo necesiten:

```tsx
// Server Component
const locale = await getLocale()
return <TranslateableContent descripcion={evento.descripcion} locale={locale} />
```

### Patrón de lectura de locale en cliente (cuando no viene como prop)
```tsx
const locale = typeof document !== 'undefined'
  ? document.cookie.match(/locale=([^;]+)/)?.[1] ?? 'es'
  : 'es'
```
Usado en `NavBar` y `BusquedaPage` para formatear fechas.
