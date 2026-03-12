# Guía de Conexión — Events Today

## Base de datos: Supabase

| Campo           | Valor                                      |
|-----------------|--------------------------------------------|
| Proyecto        | jusdsjdkvvqimrbekbbh                       |
| Región          | aws-1-eu-west-1 (Europa Oeste)             |
| Usuario BD      | postgres                                   |
| Contraseña BD   | Mallorcamola2121;                          |
| Panel           | https://supabase.com/dashboard             |

> El proyecto gratuito se **pausa automaticamente** tras 1 semana sin uso.
> Si no conecta, entra al panel y pulsa **"Restore project"** antes de arrancar.

---

## Variables de entorno (.env.local)

El archivo `.env.local` ya esta configurado con estos valores:

```
DATABASE_URL="postgresql://postgres.jusdsjdkvvqimrbekbbh:Mallorcamola2121%3B@aws-1-eu-west-1.pooler.supabase.com:5432/postgres"
NEXTAUTH_SECRET="18fb2d146d5bfb590a6da550dd41e3f9bdd3d7cb9a86448fe4ba938ea0f5ea08"
NEXTAUTH_URL="http://localhost:3000"
```

> La `;` de la contraseña va codificada como `%3B` en la URL.
> En texto plano la contraseña es: `Mallorcamola2121;`

---

## Comandos para arrancar

```bash
cd "C:\Users\Marco\Desktop\proyecto\events-today"

# Solo la primera vez o si reseteas la BD:
npx prisma migrate dev --name init
npx prisma db seed

# Cada vez que quieras arrancar:
npm run dev
```

Abre http://localhost:3000

---

## Credenciales de prueba

| Usuario | Contrasena | Rol   | Premium |
|---------|------------|-------|---------|
| adm     | 123456     | Admin | No      |
| SALVA   | 1234       | User  | Si      |
| Miguel  | 123456     | User  | Si      |
| pepe    | 123456     | User  | No      |

---

## Si la BD no conecta

1. Entra en https://supabase.com → tu proyecto
2. Comprueba que el estado es **Active** (punto verde)
3. Si dice **Paused** → pulsa "Restore project" y espera 2 min
4. Vuelve a ejecutar `npm run dev`

## Si necesitas recargar los datos de prueba

```bash
npx prisma db seed
```

## Si cambias el schema de Prisma

```bash
npx prisma migrate dev --name nombre_del_cambio
npx prisma generate
```
