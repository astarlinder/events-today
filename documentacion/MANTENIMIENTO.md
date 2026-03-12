# Manual de Mantenimiento — Events Today
**Última actualización:** 10 de marzo de 2026

Guía de operaciones: qué hacer cuando algo falla, cómo revisar logs y cómo mantener el sistema funcionando.

---

## 1. Monitorización y Logs

### Dónde ver los logs en producción (Vercel)
1. Ir a [vercel.com](https://vercel.com) → tu proyecto → pestaña **Logs**
2. Filtrar por función: `api/eventos`, `api/translate`, `api/auth`, etc.
3. Los logs tienen formato JSON estructurado:
```json
{"level":"ERROR","msg":"Login fallido","nombre":"pepe","ip":"1.2.3.4","ts":"2026-03-10T..."}
{"level":"INFO","msg":"Login exitoso","nombre":"SALVA","ts":"2026-03-10T..."}
{"level":"WARN","msg":"Rate limit excedido","ip":"1.2.3.4","path":"/api/auth","ts":"..."}
```

### Dónde ver los logs en local
Los logs salen directamente en la terminal donde corre `npm run dev`.

### Qué buscar en los logs
| Mensaje | Causa | Acción |
|---------|-------|--------|
| `Rate limit excedido` frecuente | Posible ataque brute force | Revisar IP, considerar bloqueo |
| `Login fallido` repetido | Contraseña incorrecta o bot | Normal si es esporádico |
| `Translation API error` | MyMemory caída o límite alcanzado | Ver sección 4 |
| `Unauthorized` en `/api/premium` | Intento de acceso sin ser admin | Normal, la seguridad funciona |
| Errores de Prisma | BD caída o schema desincronizado | Ver sección 2 |

---

## 2. Problemas con la Base de Datos

### Supabase pausado (plan gratuito)
**Síntoma:** La app carga pero no hay datos. Error en consola: `connection refused` o `ECONNREFUSED`.

**Solución:**
1. Ir a [supabase.com](https://supabase.com) → tu proyecto
2. Si el estado es **Paused** → clic en **"Restore project"**
3. Esperar 2-3 minutos
4. Volver a cargar la app

> El plan gratuito pausa el proyecto tras 1 semana sin actividad.

---

### Error de conexión en Vercel (producción)
**Síntoma:** 500 en APIs que usan la BD.

**Checklist:**
- [ ] ¿`DATABASE_URL` en Vercel usa el **Transaction Pooler** (puerto 6543, `?pgbouncer=true`)?
- [ ] ¿El proyecto de Supabase está activo (no pausado)?
- [ ] ¿La contraseña tiene `;`? → debe estar codificada como `%3B` en la URL

---

### Schema desincronizado tras cambios en Prisma
**Síntoma:** Error `Unknown field` o `Column does not exist` en las queries.

**Solución:**
```bash
npx prisma migrate dev --name descripcion_del_cambio
npx prisma generate
```

---

## 3. Scraper roto o sin datos

### Diagnóstico rápido
```bash
npx tsx scripts/scrapeEventos.ts
```
Si hay 0 eventos nuevos o hay errores, seguir con el checklist.

---

### Caso A: Eventbrite cambió su API
**Síntoma:** El scraper devuelve 0 eventos o errores 400/401.

**Pasos:**
1. Revisar la [documentación oficial de Eventbrite API](https://www.eventbrite.com/platform/api)
2. Comprobar si el endpoint `/v3/events/search/` sigue activo
3. Verificar que `EVENTBRITE_TOKEN` en `.env.local` sigue siendo válido (pueden expirar)
4. Si cambió la estructura del JSON, actualizar el mapeo de campos en `scripts/scrapeEventos.ts`

**Campos críticos a verificar:**
```
evento.name.text        → titulo
evento.description.text → descripcion
evento.start.utc        → fecha
evento.url              → llegar
evento.logo.url         → foto
evento.category_id      → para el CATEGORY_MAP
```

---

### Caso B: InfoMallorca cambió su HTML
**Síntoma:** Scraper de InfoMallorca devuelve campos vacíos o errores de selectores CSS.

**Pasos:**
1. Abrir la URL de InfoMallorca en el navegador
2. Inspeccionar el HTML con DevTools (F12)
3. Buscar los nuevos selectores CSS para título, fecha, descripción e imagen
4. Actualizar los selectores en `scripts/scrapeEventos.ts`

---

### Caso C: El scraper funcionó pero la BD tiene datos incorrectos
**Pasos:**
1. Abrir Prisma Studio para inspeccionar:
```bash
npx prisma studio
```
2. Revisar los últimos eventos importados (ordenar por `id` DESC)
3. Si hay eventos con `categoria: OTROS` de forma masiva → revisar el `CATEGORY_MAP` en el scraper
4. Si hay eventos con `puebloId: 1` para todo → revisar la lógica de asignación de pueblo
5. Borrar los eventos incorrectos desde Prisma Studio o con:
```bash
# Cuidado: borra TODOS los eventos. Solo usar en desarrollo.
npx prisma studio  # preferible borrar manualmente los incorrectos
```

---

### Caso D: El scraper dejó la BD vacía
Esto no debería pasar con el patrón upsert actual, pero si ocurre:

1. Verificar si hay eventos en BD:
```bash
npx prisma studio  # tabla Evento
```
2. Si está vacía, recargar los datos de prueba:
```bash
npx tsx prisma/seed.ts
```
3. Ejecutar el scraper de nuevo cuando esté corregido.

---

## 4. Traducción automática rota (MyMemory)

**Síntoma:** Al abrir un evento en EN/DE, aparece "Translation error. Please try again." en lugar de la descripción traducida.

**Diagnóstico:**
1. Comprobar el estado de MyMemory: `https://api.mymemory.translated.net/get?q=test&langpair=es|en`
   - Si responde con `responseStatus: 200` → la API funciona
   - Si devuelve error → la API está caída temporalmente

2. Verificar el límite diario: MyMemory permite ~5000 palabras/día de forma anónima.
   - Si se supera el límite, las peticiones fallan hasta las 00:00 UTC
   - Solución rápida: registrarse en MyMemory y añadir el email como parámetro `&de=tu@email.com` para aumentar el límite a 10.000 palabras/día

**En ambos casos:**
- El componente `TranslateableContent` muestra el texto original en español si la traducción falla → la app sigue funcionando
- No es un error crítico, el usuario puede leer el evento en español

---

## 5. Errores de autenticación

### Los usuarios no pueden hacer login
**Checklist:**
- [ ] `NEXTAUTH_SECRET` configurado en variables de entorno
- [ ] `NEXTAUTH_URL` coincide exactamente con el dominio (sin barra final)
- [ ] Supabase activo y accesible

---

### Premium no se actualiza tras activarlo
**Síntoma:** Admin activa premium, el usuario no ve el cambio sin hacer logout/login.

**Nota:** Esto está corregido. El JWT callback maneja `trigger === 'update'` en `lib/auth.ts`. Si vuelve a ocurrir:
1. Verificar que `lib/auth.ts` tiene el bloque `if (trigger === 'update')`
2. Verificar que la página de premium llama a `update({ premium: true })` de `useSession`

---

## 6. Actualizaciones de dependencias

### Cuándo actualizar
- **NextAuth, Prisma, next-intl:** Solo actualizar cuando haya un bug crítico o feature necesario. Estos tienen breaking changes frecuentes.
- **Tailwind CSS:** Estable, actualizar con precaución (v4 tiene nueva sintaxis).
- **Next.js:** Seguir las release notes. Las versiones minor suelen ser seguras.

### Cómo actualizar de forma segura
```bash
# Ver qué hay disponible
npm outdated

# Actualizar una dependencia específica (más seguro)
npm install next@latest

# Comprobar que todo funciona
npx next build
npx tsc --noEmit
```

---

## 7. Calendario de mantenimiento recomendado

| Frecuencia | Tarea |
|-----------|-------|
| Diario (automático) | Scraper de eventos (03:00 AM) |
| Semanal | Revisar logs en Vercel por errores o patrones anómalos |
| Mensual | Comprobar que Supabase no está pausado, revisar cuota de MyMemory |
| Trimestral | Revisar si Eventbrite cambió su API, actualizar dependencias críticas |
| Cuando sea necesario | Restaurar Supabase si está pausado, corregir selectores del scraper |

---

## 8. Contacto y recursos

| Recurso | URL |
|---------|-----|
| Supabase Dashboard | https://supabase.com/dashboard |
| Vercel Dashboard | https://vercel.com/dashboard |
| Eventbrite API Docs | https://www.eventbrite.com/platform/api |
| MyMemory API | https://mymemory.translated.net/doc/spec.php |
| Next.js Docs | https://nextjs.org/docs |
| Prisma Docs | https://www.prisma.io/docs |
| next-intl Docs | https://next-intl-docs.vercel.app |
