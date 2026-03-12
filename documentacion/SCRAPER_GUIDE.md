# Guía del Scraper de Eventos — Events Today
**Última actualización:** 10 de marzo de 2026

---

## Script actual

**Archivo:** `scripts/scrapeEventos.ts`

```bash
# Ejecutar manualmente
npx tsx scripts/scrapeEventos.ts
```

El script usa Puppeteer + la API de Eventbrite y hace **upsert** por URL del evento, evitando duplicados y pérdida de datos si el scraper falla a mitad.

---

## 1. Fuentes de Datos

### Eventbrite API (fuente principal)
- **Endpoint:** `GET https://www.eventbriteapi.com/v3/events/search/`
- **Tipo:** JSON API con Private Token
- **Parámetros de búsqueda:**
  - `location.address=palma+de+mallorca`
  - `location.within=20km`
  - `expand=venue,organizer,category`
- **Límite plan gratuito:** 1.000 llamadas/día
- **Token:** configurar en `.env.local` como `EVENTBRITE_TOKEN`

### InfoMallorca (fuente complementaria)
- **URL:** `infomallorca.net/agenda/index.es.html`
- **Tipo:** HTML estático, scraping con selectores CSS
- **No requiere:** JS dinámico ni API key
- **Campos:** Título, fecha, lugar, descripción, imagen
- **Recomendación:** Máx. 1 petición/segundo, incluir `User-Agent` de navegador real

---

## 2. Mapeo de Categorías

El scraper tiene un `CATEGORY_MAP` que asigna categorías internas basándose en palabras clave del título/descripción del evento:

| Keywords detectadas | Categoría asignada |
|--------------------|--------------------|
| música, concierto, jazz, rock, dj, festival, band | `MUSICA` |
| gastronomía, restaurante, cena, vino, tapas, food | `GASTRONOMIA` |
| arte, cultura, museo, exposición, teatro, cine | `CULTURA` |
| mercado, mercadillo, feria, artesanía, craft | `MERCADILLOS` |
| fiesta, party, nightclub, discoteca, club | `OCIO_NOCTURNO` |
| deporte, running, ciclismo, yoga, fitness, golf | `DEPORTES` |
| familia, niños, kids, infantil, familiar | `FAMILIA` |
| (sin coincidencia) | `OTROS` (fallback) |

---

## 3. Proceso ETL

### Extract
```
Eventbrite API → lista de eventos en JSON
InfoMallorca   → HTML parseado con Puppeteer/selectores CSS
```

### Transform
1. Limpiar HTML de las descripciones (strip tags)
2. Normalizar fechas a formato ISO-8601
3. Asignar `puebloId` basándose en el venue:
   - Palma → `1`
   - Llucmajor → `2`
   - Inca → `3`
   - Andratx → `4`
   - Sóller → `5`
   - Resto de Mallorca → `1` (Palma por defecto)
4. Asignar `categoria` mediante `CATEGORY_MAP`
5. Detectar si es evento premium (criterio: precio > umbral o categoría específica)

### Load (Upsert)
```ts
// Patrón usado en el scraper — no deleteMany + create
const existing = await prisma.evento.findFirst({ where: { llegar: url } })
if (existing) {
  await prisma.evento.update({ where: { id: existing.id }, data: { ...campos } })
} else {
  await prisma.evento.create({ data: { ...campos } })
}
```

Este patrón es seguro: si el scraper falla a mitad, los eventos ya insertados no se pierden.

Al final del scraping se eliminan los eventos cuya URL ya no aparece en la fuente (eventos pasados o cancelados).

---

## 4. Automatización (pendiente)

Se recomienda ejecutar el scraper cada 24h a las 03:00 AM. Opciones:

### Opción A: Vercel Cron Jobs (recomendada para producción)
```json
// vercel.json
{
  "crons": [
    {
      "path": "/api/cron/scrape",
      "schedule": "0 3 * * *"
    }
  ]
}
```
Crear `app/api/cron/scrape/route.ts` que ejecute la lógica del scraper.
Proteger con `CRON_SECRET` en la cabecera para evitar ejecuciones no autorizadas.

### Opción B: GitHub Actions
```yaml
on:
  schedule:
    - cron: '0 3 * * *'
```

---

## 5. Resultado del scraper

Al finalizar, el script imprime un resumen:
```
✅ Scraping completado
   Nuevos: 12
   Actualizados: 38
   Sin cambios: 2
   Eliminados: 3
```

---

## 6. Limitaciones conocidas

| Limitación | Detalle |
|-----------|---------|
| Eventbrite plan free | 1.000 llamadas/día |
| MyMemory (traducción) | ~5.000 palabras/día gratis sin key |
| InfoMallorca | Sin bloqueo activo, respetar 1 req/s |
| Pueblos fuera de la lista | Se asignan a Palma (id=1) por defecto |
| Imágenes | Se guarda la URL externa; si Eventbrite la elimina, el fallback muestra el emoji de la categoría |

---

*Para ver la implementación completa: `scripts/scrapeEventos.ts`*
