# API Reference — Events Today
**Última actualización:** 10 de marzo de 2026

---

## 1. Eventos — `/api/eventos`

### GET: Buscar eventos
**Auth requerida:** Sí (usuario autenticado)

**Parámetros (Query):**
| Parámetro    | Tipo   | Descripción |
|-------------|--------|-------------|
| `puebloId`   | number | ID del pueblo (1–5) |
| `categoria`  | string | Valor del enum. Se puede repetir para múltiples. |
| `fechaStart` | ISO    | Inicio del rango de fechas |
| `fechaEnd`   | ISO    | Fin del rango de fechas |

**Lógica:**
- Devuelve eventos futuros que coincidan con los filtros.
- Usuarios `USER` sin premium: solo eventos con `isPremium: false`.
- Usuarios `ADMIN`: ven todos los eventos (bypass del filtro premium).

---

### POST: Crear evento
**Auth requerida:** Sí — solo `role: ADMIN`

**Body (validado con Zod):**
```json
{
  "titulo": "string",
  "foto": "string (opcional)",
  "descripcion": "string",
  "precio": "string",
  "hora": "string",
  "fecha": "ISO date",
  "categoria": "MUSICA | GASTRONOMIA | CULTURA | MERCADILLOS | OCIO_NOCTURNO | DEPORTES | FAMILIA | OTROS",
  "llegar": "string URL (opcional)",
  "isPremium": "boolean",
  "puebloId": "number"
}
```

---

## 2. Evento individual — `/api/eventos/[id]`

### DELETE: Borrar evento
**Auth requerida:** Sí — solo `role: ADMIN`

---

## 3. Autenticación — `/api/auth/[...nextauth]`

Manejado por NextAuth v4. Implementa:
- **Login:** `CredentialsProvider` — compara password con bcrypt
- **JWT:** Incluye `id`, `role`, `premium` en el token
- **Actualización premium:** Maneja `trigger === 'update'` para refrescar `premium` en el JWT sin logout

---

## 4. Registro — `/api/register`

### POST: Crear usuario
**Auth requerida:** No

**Body (validado con Zod):**
```json
{
  "dni": "string (8 dígitos + 1 letra)",
  "nombre": "string (2–50 chars)",
  "apellidos": "string (2–100 chars)",
  "email": "string (email válido)",
  "password": "string (mín. 6 chars)"
}
```

**Lógica:** Hashea password con bcrypt (salt 12), crea usuario con `role: USER`, `premium: false`.

---

## 5. Premium — `/api/premium`

### POST: Activar premium de un usuario
**Auth requerida:** Sí — solo `role: ADMIN`

**Body:**
```json
{ "nombre": "string (nombre del usuario a activar)" }
```

> ⚠️ Este endpoint es para demo/admin. No está conectado a pasarela de pago real.

---

## 6. Pueblos — `/api/pueblos`

### GET: Listar pueblos
**Auth requerida:** No (dato público)

**Respuesta:**
```json
[
  { "id": 1, "nombre": "Palma" },
  { "id": 2, "nombre": "Llucmajor" },
  ...
]
```

---

## 7. Idioma — `/api/lang`

### POST: Cambiar idioma de la interfaz
**Auth requerida:** No

**Body:**
```json
{ "locale": "es | en | de" }
```

**Lógica:** Setea cookie `locale` con expiración de 1 año. El cliente llama `router.refresh()` para que next-intl recargue los mensajes.

---

## 8. Traducción — `/api/translate`

### POST: Traducir texto al idioma activo
**Auth requerida:** Sí (usuario autenticado, para evitar abuso)

**Body:**
```json
{ "text": "string (máx. 4900 chars)", "target": "en | de" }
```

**Respuesta:**
```json
{ "translatedText": "string" }
```

**Lógica:**
- Llama a la API gratuita de **MyMemory** (`api.mymemory.translated.net`)
- Asume origen en español (`langpair=es|{target}`)
- Cachea respuesta 24h en el edge de Next.js (`next: { revalidate: 86400 }`)
- Rechaza si `target` no es `en` o `de`

---

## Enums de referencia

### Categoria
```
MUSICA | GASTRONOMIA | CULTURA | MERCADILLOS | OCIO_NOCTURNO | DEPORTES | FAMILIA | OTROS
```

### Role
```
USER | ADMIN
```

---

## Rate Limiting

| Endpoint              | Límite              |
|-----------------------|---------------------|
| POST `/api/auth`      | 10 intentos / 15 min por IP |
| POST `/api/register`  | 5 registros / hora por IP   |
| Resto de APIs         | 50 req / min por IP         |

---

*Para implementación detallada ver archivos en `app/api/` y `lib/`.*
