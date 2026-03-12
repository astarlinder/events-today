-- Migración: Actualización de categorías de eventos
-- Convierte los valores antiguos a los nuevos antes de cambiar el tipo

-- Paso 1: Crear nuevo tipo enum
CREATE TYPE "Categoria_new" AS ENUM ('MUSICA', 'GASTRONOMIA', 'CULTURA', 'MERCADILLOS', 'OCIO_NOCTURNO', 'DEPORTES', 'FAMILIA', 'OTROS');

-- Paso 2: Convertir datos existentes al nuevo enum
ALTER TABLE "Evento"
  ALTER COLUMN "categoria" TYPE "Categoria_new"
  USING (
    CASE "categoria"::text
      WHEN 'CONCIERTO'   THEN 'MUSICA'
      WHEN 'BAILE'       THEN 'OCIO_NOCTURNO'
      WHEN 'FERIA'       THEN 'CULTURA'
      WHEN 'RESTAURANTE' THEN 'GASTRONOMIA'
      WHEN 'FIESTA'      THEN 'OTROS'
      ELSE 'OTROS'
    END
  )::"Categoria_new";

-- Paso 3: Eliminar tipo antiguo y renombrar el nuevo
DROP TYPE "Categoria";
ALTER TYPE "Categoria_new" RENAME TO "Categoria";
