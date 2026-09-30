-- Esquema inicial de Come Feliz. Todas las fechas son milisegundos desde epoch (UTC).

-- Códigos de coach. `code` es el código normalizado (mayúsculas, sin guiones),
-- `display_code` es el formato que se muestra (MF-XXXX-XXXX).
CREATE TABLE IF NOT EXISTS codes (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  display_code TEXT NOT NULL,
  client_name TEXT NOT NULL,
  note TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  revoked INTEGER NOT NULL DEFAULT 0,
  max_devices INTEGER NOT NULL DEFAULT 2
);

CREATE INDEX IF NOT EXISTS idx_codes_created_at ON codes (created_at);

-- Dispositivos vinculados a cada código (id aleatorio generado por la app).
CREATE TABLE IF NOT EXISTS code_devices (
  code_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  first_seen INTEGER NOT NULL,
  PRIMARY KEY (code_id, device_id)
);

-- Fotos analizadas por día. usage_key = "code:<id>" o "rc:<appUserId>";
-- day = fecha en República Dominicana (UTC-4), formato YYYY-MM-DD.
CREATE TABLE IF NOT EXISTS usage (
  usage_key TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (usage_key, day)
);

-- Caché de comprobaciones positivas en RevenueCat (12 horas).
CREATE TABLE IF NOT EXISTS entitlement_cache (
  app_user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  checked_at INTEGER NOT NULL
);

-- Intentos de canje por IP y hora (protección contra fuerza bruta).
-- hour = "YYYY-MM-DDTHH" en UTC.
CREATE TABLE IF NOT EXISTS redeem_attempts (
  ip TEXT NOT NULL,
  hour TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (ip, hour)
);
