# Documentación de Producto — Events Today
**Última actualización:** 10 de marzo de 2026

---

## 1. Propuesta de Valor

**Events Today** es la agenda de eventos de Mallorca más completa y accesible, diseñada para que tanto turistas como residentes encuentren su plan perfecto en segundos, en su idioma y filtrado por lo que les interesa.

---

## 2. User Personas

### Persona A — El Turista (Lars, 34 años, alemán)
> "Llegué ayer a Palma. Quiero saber qué pasa este finde sin tener que buscar en webs en español."

- **Idioma:** Alemán o inglés
- **Dispositivo:** Móvil, en movimiento
- **Motivación:** Descubrir planes locales auténticos durante sus vacaciones
- **Comportamiento:** Filtra por fecha (hoy / este finde), quiere descripciones traducidas, comparte eventos con amigos por WhatsApp
- **Frustración:** Webs solo en español, sin imágenes, con información desactualizada
- **Funcionalidades clave:** LangSwitcher, traducción automática, ShareButton, filtro de fechas, EventCard con imagen

---

### Persona B — El Residente (María, 28 años, española)
> "Vivo en Palma. Busco planes de gastronomía o cultura para el finde con mi pareja."

- **Idioma:** Español
- **Dispositivo:** Móvil y desktop
- **Motivación:** Mantenerse al día con los eventos locales, descubrir sitios nuevos
- **Comportamiento:** Filtra por categoría (Gastronomía, Cultura), explora por pueblo, repite uso semanal
- **Frustración:** Eventos duplicados, fechas erróneas, eventos ya pasados que siguen apareciendo
- **Funcionalidades clave:** Filtros de categoría, filtro por pueblo, badge de eventos Premium, descuentos

---

### Persona C — El Admin (Marco, el desarrollador/gestor)
> "Quiero añadir eventos manualmente y activar premium para usuarios concretos."

- **Funcionalidades clave:** `/admin` con stats, `/admin/eventos` para crear/borrar, activar premium por nombre de usuario

---

## 3. Mapa del Sitio (Sitemap)

```
/                           → Landing pública (stats, categorías, eventos hoy, este finde)
│
├── /login                  → Acceso con DNI/nombre + contraseña
├── /register               → Registro de nuevo usuario
│
├── /busqueda               → Búsqueda de eventos (requiere auth)
│   └── ?puebloId=&categoria=&fechaStart=&fechaEnd=
│
├── /eventos/[id]           → Detalle de evento (requiere auth)
│
├── /premium                → Comparativa de planes + CTA
│
└── /admin                  → Solo ADMIN
    ├── /admin              → Dashboard: stats de usuarios
    └── /admin/eventos      → Crear y eliminar eventos
```

**Rutas de API internas:**
```
/api/auth/[...nextauth]
/api/eventos
/api/eventos/[id]
/api/register
/api/premium
/api/pueblos
/api/lang
/api/translate
```

---

## 4. Historias de Usuario

### Búsqueda y descubrimiento
- Como **turista**, quiero cambiar el idioma a inglés para entender toda la interfaz y las descripciones de los eventos.
- Como **turista**, quiero filtrar eventos por "Este fin de semana" para planificar mis últimos días en Mallorca.
- Como **residente**, quiero filtrar por "Gastronomía" en "Palma" para encontrar catas de vino este sábado.
- Como **usuario**, quiero ver la foto del evento antes de entrar al detalle para decidir si me interesa.

### Detalle y compartir
- Como **usuario**, quiero ver la descripción del evento en mi idioma sin tener que salir de la app.
- Como **usuario**, quiero compartir un evento por WhatsApp con el título, fecha y enlace en un solo tap.
- Como **usuario**, quiero saber el precio del evento directamente desde la card, sin entrar al detalle.

### Premium
- Como **usuario free**, quiero ver qué eventos premium existen aunque no pueda ver sus detalles, para decidir si vale la pena suscribirme.
- Como **usuario premium**, quiero ver el descuento que tengo en cada evento premium sin tener que calcularlo.
- Como **usuario premium**, quiero ver la ubicación exacta y todos los detalles de eventos exclusivos.

### Admin
- Como **admin**, quiero crear eventos manualmente para añadir planes que el scraper no detectó.
- Como **admin**, quiero activar el plan premium de un usuario específico desde el panel.

---

## 5. Reglas de Negocio

### Visibilidad de eventos
| Tipo de evento | Usuario no autenticado | Usuario free | Usuario premium |
|---------------|----------------------|--------------|-----------------|
| `isPremium: false` | ✅ Ve la landing | ✅ Acceso completo | ✅ Acceso completo |
| `isPremium: true` | ✅ Ve la landing | 🔒 Descripción truncada + sidebar bloqueado | ✅ Acceso completo + descuento |

### Eventos pasados
- Los eventos con `fecha` anterior a la fecha actual **no aparecen en los resultados de búsqueda** (el API filtra con `fecha >= now()`).
- En la landing, los eventos de "Hoy" y "Este fin de semana" también filtran por fecha actual.
- Los eventos pasados permanecen en la BD como histórico — no se borran automáticamente.
- El scraper elimina eventos cuya URL ya no existe en la fuente (cancelados o eliminados por el organizador).

### Descuentos Premium
- Solo se aplican si `isPremiumUser === true` Y `evento.isPremium === true`.
- El descuento es pseudoaleatorio basado en `evento.id % 5`: valores posibles 10%, 15%, 20%, 25%, 30%.
- Es un descuento informativo/visual. No hay integración real de pago por evento.

### Categorización automática (scraper)
El scraper asigna categoría mediante palabras clave en título + descripción:
- **MUSICA:** música, concierto, jazz, rock, dj, festival, band...
- **GASTRONOMIA:** gastronomía, restaurante, cena, vino, tapas, food...
- **CULTURA:** arte, cultura, museo, exposición, teatro, cine...
- **MERCADILLOS:** mercado, mercadillo, feria, artesanía, craft...
- **OCIO_NOCTURNO:** fiesta, party, nightclub, discoteca, club...
- **DEPORTES:** deporte, running, ciclismo, yoga, fitness, golf...
- **FAMILIA:** familia, niños, kids, infantil, familiar...
- **OTROS:** fallback si ningún keyword coincide

### Premium (activación)
- Solo un `ADMIN` puede activar el plan premium de un usuario (`POST /api/premium`).
- La activación actualiza `premium: true` en BD y refresca el JWT automáticamente (sin logout).
- No hay pasarela de pago real. Es una demo/simulación.

### Pueblos
- Solo se muestran los 5 pueblos predefinidos en la BD: Palma, Llucmajor, Inca, Andratx, Sóller.
- Eventos del scraper de zonas no listadas se asignan a Palma (id=1) por defecto.

---

## 6. Métricas de éxito (a futuro)

- Tiempo medio para encontrar un evento (objetivo: < 30 segundos)
- % de usuarios que comparten un evento (ShareButton clicks)
- Conversión free → premium
- Retención semanal (usuarios que vuelven a buscar)
- Eventos activos en BD / semana
