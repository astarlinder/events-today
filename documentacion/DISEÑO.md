# Guía de Diseño y UI — Events Today
**Última actualización:** 10 de marzo de 2026

---

## 1. Identidad Visual

### Colores
| Rol | Valor Tailwind | Hex | Uso |
|-----|---------------|-----|-----|
| Primario | `orange-500` | `#f97316` | CTAs, badges activos, acentos, logo |
| Fondo | `slate-50` | `#f8fafc` | Fondo general de la app |
| Superficie | `white` | `#ffffff` | Cards, sidebars, formularios |
| Texto principal | `slate-900` | `#0f172a` | Títulos y texto importante |
| Texto secundario | `slate-500` | `#64748b` | Labels, subtítulos, metadata |
| Éxito | `green-500` | `#22c55e` | Confirmaciones, descuentos, copiado |
| Premium | `amber-400` | `#fbbf24` | Badge premium, acciones premium |

### Tipografía
- **Fuente:** `Plus Jakarta Sans` (Google Fonts)
- **Pesos cargados:** 400, 500, 600, 700, 800
- **Configurada en:** `app/layout.tsx` con `next/font/google`

---

## 2. Sistema de Categorías

Cada categoría tiene un color de gradiente único usado en la imagen de la card y en el hero del detalle de evento.

| Categoría | Gradiente Tailwind | Emoji |
|-----------|-------------------|-------|
| `MUSICA` | `from-violet-500 to-purple-700` | 🎵 |
| `GASTRONOMIA` | `from-orange-400 to-red-500` | 🍴 |
| `CULTURA` | `from-amber-400 to-yellow-600` | 🏛️ |
| `MERCADILLOS` | `from-emerald-400 to-teal-600` | 🛍️ |
| `OCIO_NOCTURNO` | `from-pink-500 to-rose-700` | 🎉 |
| `DEPORTES` | `from-sky-400 to-blue-600` | 🚴 |
| `FAMILIA` | `from-lime-400 to-green-600` | 👨‍👩‍👧 |
| `OTROS` | `from-slate-400 to-slate-600` | 📅 |

Los badges de categoría usan clases CSS en `globals.css`: `cat-MUSICA`, `cat-GASTRONOMIA`, etc.

---

## 3. Componentes y Patrones

### EventCard
- **Border radius:** `rounded-2xl`
- **Hover:** clase `card-hover` (definida en `globals.css`) — lift + shadow
- **Imagen:** `h-44`, `object-cover`. Si falla o no existe → gradiente de la categoría + emoji centrado en `text-6xl`
- **Overlay precio:** `bg-white/90 backdrop-blur` abajo-izquierda
- **Badge categoría:** arriba-izquierda, fondo según `cat-{CATEGORIA}`
- **Badge premium:** `bg-amber-400 text-amber-900` arriba-derecha

### Botones
```
.btn-primary  → bg-orange-500, hover:bg-orange-600, text-white, font-bold, rounded-xl, px-5 py-2.5
.input-field  → border border-slate-200, rounded-xl, focus:ring-orange-500
```
Definidos en `globals.css`.

### Skeleton loading
```css
.skeleton → bg-slate-100, rounded, animate-pulse
```
Usado en la búsqueda mientras carga resultados.

### Glass effect
```css
.glass → bg-white/80, backdrop-blur-md, border border-white/40
```
Usado en el formulario de búsqueda sobre la imagen de fondo.

### NavBar
- Sticky con `backdrop-blur` y `border-b border-slate-100`
- Altura: `h-16`
- Logo: `text-xl font-extrabold` — "Events" en slate-900, "Today" en orange-500

### Premium overlay (eventos bloqueados)
En la página de detalle, los eventos premium para usuarios free muestran:
- Descripción truncada a 120 caracteres con gradiente que la difumina
- Sidebar con badge ⭐, texto explicativo y CTA "Ver planes Premium"
- **No** se aplica blur/grayscale en la imagen (la imagen sí es visible)

---

## 4. Iconografía

Los iconos se implementan con **SVG inline** directamente en los componentes (no se usa ninguna librería de iconos como Lucide). Esto evita dependencias extra y permite control total sobre el estilo.

Patrón habitual:
```tsx
<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="..." />
</svg>
```

Los emojis se usan como iconos visuales en categorías, estados vacíos y badges.

---

## 5. Responsive

| Breakpoint | Comportamiento |
|-----------|----------------|
| Mobile (< sm) | Grid 1 col, nav colapsada, share sticky mobile |
| Tablet (sm–lg) | Grid 2 cols, nav visible |
| Desktop (lg+) | Grid 3–4 cols, sidebar sticky en detalle, share en sidebar |

---

## 6. Animaciones

Definidas en `globals.css`:
- `animate-fade-in` — entrada suave del grid de resultados
- `animate-pulse` — skeleton loading
- `card-hover` — `hover:-translate-y-1 transition-all duration-200 hover:shadow-lg`

> ⚠️ No usar clases dinámicas con template literals (`delay-${i * 100}`). Tailwind v4 no las detecta en build. Usar `style={{ animationDelay: '...' }}` si se necesitan delays variables.

---

*Para ver los estilos globales completos: `app/globals.css`*
