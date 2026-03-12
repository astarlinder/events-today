# Deploy en Vercel — Events Today
**Última actualización:** 10 de marzo de 2026

---

## Diferencia de conexión BD: local vs producción

| Entorno | Pooler | Puerto | Parámetro extra |
|---------|--------|--------|-----------------|
| Local (`.env.local`) | Session Pooler | 5432 | ninguno |
| Vercel (producción) | Transaction Pooler | 6543 | `?pgbouncer=true` |

Vercel usa funciones Serverless con conexiones muy cortas → necesita Transaction Pooler.

---

## Variables de entorno en Vercel

En **vercel.com → tu proyecto → Settings → Environment Variables**, añadir:

| Variable | Valor |
|----------|-------|
| `DATABASE_URL` | URL del **Transaction Pooler** (puerto 6543, con `?pgbouncer=true`) |
| `NEXTAUTH_SECRET` | Generar uno nuevo: `openssl rand -hex 32` (no usar el de desarrollo) |
| `NEXTAUTH_URL` | `https://[tu-dominio].vercel.app` (lo sabrás tras el primer deploy) |

### Obtener la URL del Transaction Pooler
1. Supabase Dashboard → tu proyecto → **Connect**
2. Connection method: **Transaction pooler**
3. Copiar la URL (formato `postgresql://postgres.REF:PASSWORD@HOST:6543/postgres?pgbouncer=true`)
4. Si la contraseña tiene `;` → codificarla como `%3B`

---

## Pasos de deploy

### 1. Instalar Vercel CLI (una sola vez)
```bash
npm install -g vercel
```

### 2. Login
```bash
vercel login
```

### 3. Primer deploy
```bash
cd "C:\Users\Marco\Desktop\proyecto\events-today"
vercel
```
Responder:
- Set up and deploy? → **Y**
- Which scope? → tu cuenta
- Link to existing project? → **N**
- Project name? → `events-today`
- In which directory? → **.** (punto)

### 4. Añadir variables de entorno
Hacerlo en el panel de Vercel **antes** del siguiente paso.

### 5. Deploy a producción
```bash
vercel --prod
```

---

## Tras el primer deploy

1. Vercel da la URL final (ej: `https://events-today-abc123.vercel.app`)
2. Actualizar `NEXTAUTH_URL` en Vercel con esa URL exacta
3. Volver a ejecutar `vercel --prod` para que coja el nuevo valor

---

## Checklist pre-deploy

- [ ] `.env.local` funciona en local (`npm run dev` sin errores)
- [ ] `npx next build` completa sin errores de TypeScript
- [ ] Variables de entorno añadidas en Vercel (DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL)
- [ ] `DATABASE_URL` usa Transaction Pooler (puerto 6543, `?pgbouncer=true`)
- [ ] `NEXTAUTH_SECRET` es diferente al de desarrollo
- [ ] Supabase está activo (no pausado)

---

## Si algo falla tras el deploy

| Síntoma | Causa probable | Solución |
|---------|---------------|----------|
| Error 500 en login | `NEXTAUTH_SECRET` o `NEXTAUTH_URL` mal configurados | Revisar env vars en Vercel |
| Error de BD | `DATABASE_URL` incorrecto o Supabase pausado | Usar Transaction Pooler, verificar Supabase activo |
| Redirect loop en auth | `NEXTAUTH_URL` no coincide con el dominio real | Actualizar con la URL exacta de Vercel |
| Imágenes no cargan | Dominios no en `remotePatterns` de `next.config.ts` | Añadir el dominio a la lista |
