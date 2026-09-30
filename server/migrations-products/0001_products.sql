-- Productos de marca para buscar por código de barras (GET /v1/products/:code).
-- Van en una base D1 APARTE (come-feliz-productos, binding PRODUCTS): aquí no hay datos de usuarios
-- y se puede borrar y volver a cargar entera con `npm run products:build` (ver server/README.md).
-- Valores por 100 g (o 100 ml en bebidas, como en la etiqueta); sodio en mg.

-- USDA FoodData Central, Branded Foods (dominio público): etiqueta enviada por el fabricante.
CREATE TABLE IF NOT EXISTS usda_products (
  gtin          TEXT PRIMARY KEY,   -- código sin ceros a la izquierda (src/lib/barcode.ts)
  name          TEXT NOT NULL,
  brand         TEXT,
  kcal          REAL NOT NULL,
  protein       REAL NOT NULL,
  carbs         REAL NOT NULL,
  fat           REAL NOT NULL,
  fiber         REAL,
  sugar         REAL,
  sodium        REAL,
  serving_label TEXT,               -- medida casera de la etiqueta, p. ej. «4 oz.»
  serving_grams REAL,
  ref           TEXT NOT NULL,      -- FDC id: https://fdc.nal.usda.gov/food-details/<ref>/nutrients
  updated       TEXT                -- fecha de modificación en el USDA (se queda la más reciente)
) WITHOUT ROWID;

-- Open Food Facts (ODbL 1.0), filtrado. Es una base derivada: la atribución y el método de filtrado
-- se publican en /data. Tabla separada de la del USDA a propósito.
CREATE TABLE IF NOT EXISTS off_products (
  gtin          TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  brand         TEXT,
  kcal          REAL NOT NULL,
  protein       REAL NOT NULL,
  carbs         REAL NOT NULL,
  fat           REAL NOT NULL,
  fiber         REAL,
  sugar         REAL,
  sodium        REAL,
  serving_label TEXT,
  serving_grams REAL,
  ref           TEXT NOT NULL       -- código tal como lo publica Open Food Facts
) WITHOUT ROWID;

-- Fecha de la carga, número de productos y versión de cada fuente.
CREATE TABLE IF NOT EXISTS products_meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
