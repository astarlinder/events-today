# Mejoras y bugs — Events Today
**Última actualización:** 10 de marzo de 2026

---

## Bugs corregidos ✅

### ~~1. Admin no ve eventos premium en `/admin/eventos`~~
**Estado:** ✅ Corregido
**Solución aplicada:** `app/api/eventos/route.ts` — si `isAdmin === true`, se bypassa el filtro `isPremium: false`. El admin ve todos los eventos.

---

### ~~2. Activar premium no actualiza la sesión~~
**Estado:** ✅ Corregido
**Solución aplicada:** `lib/auth.ts` — añadido manejo de `trigger === 'update'` en el JWT callback. Ahora `update({ premium: true })` refresca el token sin necesidad de logout/login.

---

### ~~3. `<a>` dentro de `<a>` en EventCard~~
**Estado:** ✅ Corregido
**Problema:** La card entera estaba envuelta en `<Link>` y contenía un `<a>` de Eventbrite, causando error de hidratación.
**Solución aplicada:** Eliminado el link de Eventbrite de la card. El enlace a Eventbrite está disponible en la página de detalle del evento (sidebar).

---

## Bugs menores pendientes

### 4. Clases de animación dinámicas no se generan (Tailwind v4)
**Archivo:** `app/page.tsx`
**Problema:** Clases construidas con template literals (`delay-${i * 100}`) no son detectadas por el scanner estático de Tailwind v4. Los delays de animación no funcionan en build.
**Solución propuesta:** Usar array de clases estáticas o `style={{ animationDelay: '...' }}`.
**Prioridad:** Baja (solo afecta animaciones decorativas)

---

### 5. Stat de pueblos hardcodeado en admin
**Archivo:** `app/(main)/admin/page.tsx`
**Problema:** El contador de pueblos está hardcodeado a `5`. Si se añaden pueblos a la BD quedará desactualizado.
**Solución propuesta:** Añadir `prisma.pueblo.count()` al `Promise.all` de la página.
**Prioridad:** Baja

---

### 6. Ruta `/eventos/[id]` no protegida por middleware
**Archivo:** `middleware.ts`
**Descripción:** La ruta de detalle no está en el matcher del middleware. Un usuario no autenticado puede acceder directamente a `/eventos/[id]`. Para eventos premium muestra el CTA correcto (contenido bloqueado), para eventos públicos muestra todo el contenido sin login.
**Decisión:** Puede ser intencional (SEO — los bots pueden indexar el contenido).
**Prioridad:** Baja / intencional

---

## Pendiente funcional (roadmap)

### Prioritario
- [ ] **Deploy en Vercel** (`vercel --prod`) — ver `DEPLOY.md`
- [ ] **Scraper con datos reales** — ver `SCRAPER_GUIDE.md`

### Mejoras de gestión
- [ ] Editar eventos desde `/admin/eventos` (ahora solo crear/borrar)
- [ ] Perfil de usuario (cambiar contraseña, ver datos)
- [ ] Búsqueda por texto libre en eventos

### Mejoras de UX
- [ ] Paginación o scroll infinito en resultados de búsqueda
- [ ] Notificaciones de nuevos eventos por categoría favorita
- [ ] Mapa de eventos (Google Maps embed en detalle)

### Mejoras técnicas
- [ ] `next/image` optimizado en EventCard (actualmente usa `<img>` nativo)
- [ ] Tests (Jest + React Testing Library)
- [ ] Integrar Stripe real para pago premium
- [ ] Cron job automático para el scraper (cada 24h a las 03:00)
- [ ] Traducción al crear eventos en admin (auto-traducir al guardar)
