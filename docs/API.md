# API del servidor (Cloudflare Worker)

Contrato entre la app (`src/lib/api.ts`) y el Worker (`server/`). Todas las respuestas son JSON
(`Content-Type: application/json`) salvo las páginas HTML. Los errores siempre tienen la forma
`{ "error": "<codigo>", "message": "<texto opcional>" }`.

La app envía siempre la cabecera `X-App-Version: <versión>` (informativa).

## Niveles (tiers)

`free` < `basic` < `plus` < `coach`

- La foto con IA requiere `plus` o `coach`.
- Las compras se gestionan con RevenueCat. Entitlements en RevenueCat: `basic`, `plus`, `coach`.
  El producto Plus da `basic` + `plus`; el producto Coach da `basic` + `plus` + `coach`.
- Los códigos de coach dan el nivel `coach` hasta su fecha de vencimiento.

## `GET /health`

`200 { "ok": true }`

## `POST /v1/analyze-photo`

Analiza la foto de un plato con Claude y devuelve los alimentos estimados.

Cabeceras de identidad (al menos una):

- `X-App-User-Id: <app user id de RevenueCat>`: el Worker comprueba con la API REST de RevenueCat que
  tenga activo el entitlement `plus` o `coach`.
- `X-Coach-Token: <token>`: token devuelto por `/v1/redeem-code`; debe ser válido y no estar vencido.

Cuerpo:

```json
{ "image": "<jpeg en base64, sin prefijo data:>", "mediaType": "image/jpeg", "locale": "es" }
```

- `mediaType`: `image/jpeg` | `image/png` | `image/webp`.
- `locale`: `es` | `en` (idioma de los nombres devueltos).
- Tamaño máximo de `image`: 2 000 000 caracteres base64 (la app reduce la foto a 1024 px de lado máximo).
- El servidor detecta el tipo real de la imagen por sus bytes, acepta un prefijo `data:` y usa `es` si falta `locale`.
- El contador diario solo sube cuando el análisis sale bien.

Respuesta `200`:

```json
{
  "items": [
    {
      "name": "Arroz blanco",
      "portion": "1 taza",
      "grams": 160,
      "calories": 208,
      "protein": 4.3,
      "carbs": 45,
      "fat": 0.5,
      "confidence": "medium"
    }
  ],
  "notes": "Texto corto opcional con advertencias (por ejemplo, aceite no visible).",
  "remainingToday": 7
}
```

- `confidence`: `low` | `medium` | `high`.
- `items` puede venir vacío si no se detecta comida (con `notes` explicando).

Errores:

| Código HTTP | `error` | Cuándo |
|---|---|---|
| 400 | `bad_request` | Cuerpo inválido o tipo de imagen no permitido |
| 401 | `not_entitled` | Sin identidad válida o sin nivel Plus/Coach |
| 413 | `image_too_large` | Imagen demasiado grande |
| 429 | `daily_limit` | Se alcanzó el límite diario (`limit` en la respuesta) |
| 502 | `ai_error` | Falló la llamada a Claude o su respuesta no se pudo leer |
| 502 | `entitlement_error` | No se pudo consultar RevenueCat |
| 503 | `not_configured` | Faltan secretos en el servidor |

## `POST /v1/redeem-code`

Canjea un código de coach en un dispositivo.

Cuerpo: `{ "code": "MF-AB7K-9QXZ", "deviceId": "<uuid generado por la app>" }`

- El código no distingue mayúsculas/minúsculas y se ignoran espacios y guiones (si falta el prefijo `MF`, se añade).
- Máximo 20 intentos por IP y hora (`429 too_many_attempts`).
- Cada código admite como máximo `max_devices` dispositivos (2 por defecto).

Respuesta `200`:

```json
{ "token": "<token firmado>", "tier": "coach", "expiresAt": "2026-12-31T23:59:59.000Z", "clientName": "Ana" }
```

Errores: `400 bad_request`, `404 invalid_code`, `410 expired`, `403 revoked`, `409 device_limit`, `429 too_many_attempts`.

## `POST /v1/code-status`

La app lo llama al abrirse (si hay internet) para refrescar el vencimiento. Así el coach puede
extender o revocar un código.

Cuerpo: `{ "token": "<token>" }`

Respuesta `200`:

- `{ "valid": true, "token": "<token renovado>", "tier": "coach", "expiresAt": "..." }`
- `{ "valid": false, "reason": "expired" | "revoked" | "invalid" }`

Si el coach libera los dispositivos de un código, sus tokens dejan de valer (`invalid`) y el cliente
tiene que volver a canjear el código.

## Token de coach

`base64url(JSON payload) + "." + base64url(HMAC-SHA256(base64url(payload), TOKEN_SECRET))`

Payload: `{ "cid": "<id del código>", "did": "<deviceId>", "tier": "coach", "exp": <epoch ms> }`.
La app no puede verificar la firma: solo guarda el token y lee `expiresAt` de las respuestas.

## Panel de administración (para Marcos)

- `GET /admin`: página HTML en español (funciona en el móvil). Pide la contraseña de administrador
  (`ADMIN_PASSWORD`) y la guarda en `sessionStorage`.
- API del panel, con cabecera `Authorization: Bearer <ADMIN_PASSWORD>`:
  - `GET /admin/api/codes`: lista de códigos con estado y dispositivos.
  - `POST /admin/api/codes` `{ "clientName": "Ana", "months": 3, "note": "opcional", "maxDevices": 2 }`: crea un código.
  - `POST /admin/api/codes/:id/extend` `{ "months": 1 }`: extiende desde el vencimiento actual (o desde hoy si ya venció).
  - `POST /admin/api/codes/:id/revoke`: revoca el código.
  - `POST /admin/api/codes/:id/reset-devices`: libera los dispositivos vinculados.
  - `POST /admin/api/codes/:id/delete`: borra un código vencido o revocado (por ejemplo, si un cliente pide borrar sus datos).
- Respuestas: la lista es `{ "codes": [...] }` y crear devuelve `201 { "code": {...} }`. Cada código trae
  `id, code, clientName, note, createdAt, expiresAt, expiresOn (dd/mm/aaaa), status, devices, maxDevices`.
- Tras 20 contraseñas incorrectas por IP en una hora, el panel se bloquea temporalmente.

## Páginas públicas (para las tiendas)

- `GET /privacy` (español) y `GET /privacy?lang=en`: política de privacidad.
- `GET /terms` y `GET /terms?lang=en`: términos de uso.
- `GET /support` y `GET /support?lang=en`: soporte, con enlace a WhatsApp.
