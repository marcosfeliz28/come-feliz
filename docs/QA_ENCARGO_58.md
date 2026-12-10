# QA encargo 58: teléfono nuevo y 10 000 pruebas

**Estado:** la parte del servidor está hecha. La parte del teléfono está **pendiente**, porque el teléfono nuevo todavía no aparece en `adb devices`. La PC solo ve el ZTE y un emulador.

## 1. Identificación del teléfono
*Pendiente: el teléfono no está conectado.*

## 2. Seguridad del servidor (solo local)

**Dónde se probó:**
- Servidor: `wrangler dev --local` en `127.0.0.1:8858`.
- Código: commit `b76dc12a`.
- Base de datos: migraciones 0001–0019 aplicadas en local. El encargo pide hasta la 0024, pero la rama solo llega a la 0019.
- Pruebas: 270. Ninguna petición salió de localhost: no hubo deploy, ni `--remote`, ni inicio de sesión en Cloudflare.

**Informe completo:** [QA_58_SERVIDOR.md](../assets/ui/qa/encargo-58/servidor/QA_58_SERVIDOR.md), con los scripts y `results.json`.

### Lo grave
Nada grave.

### Medio
- **Un ataque puede cerrar el panel también para Marcos.**
  - Con 100 contraseñas malas en una hora, aunque lleguen desde varias IP, el bloqueo es global: `/admin` y `/panel` se cierran una hora para todos, Marcos incluido.
  - Código: `server/src/routes/admin.ts:16,42`.
  - Arreglo propuesto: que Marcos entre por un camino que no dependa de ese contador, por ejemplo Cloudflare Access o una lista de IP permitidas.

### Bajos
- **Rutas del coach sin límite de peticiones antes de la firma.**
  - Las rutas `/v1/coach-app/*` no limitan peticiones antes de comprobar la firma (`server/src/routes/chat.ts:224-227`).
  - Con 200 firmas malas, todas respondieron 401 y ninguna 429.
- **En local, el límite por IP se salta cambiando la cabecera `CF-Connecting-IP`** (`server/src/lib/http.ts:152`).
  - En producción no se puede explotar, porque Cloudflare reescribe esa cabecera.
- **Informativo: el correo y el WhatsApp de contacto están escritos en `server/wrangler.jsonc`.**
  - Son públicos a propósito, porque salen en los términos.
  - Mejor usar un correo de soporte.

### Lo que salió bien
- **Sin sesión, o con un token falso o vencido:** las 25 rutas protegidas responden 401.
- **Datos de otro usuario:** el usuario A no puede leer ni cambiar nada del usuario B.
- **Cuerpos de 1, 10 y 50 MB:** responden 413, sin caídas.
- **Inyección SQL:** no tiene efecto. Todas las consultas usan parámetros.
- **Límites de peticiones:**
  - sesiones: 30 por hora y teléfono, y 300 por hora y por IP;
  - admin: 20 intentos por IP;
  - chat: 60 mensajes por hora.
- **Firma del coach:** rechaza las peticiones sin firma, con otra clave, repetidas, con el cuerpo cambiado o con la hora vieja.
- **Configuración:** no hay CORS `*`, no se filtran trazas de error y no hay claves escritas en el código.

### Sin comprobar
- El cuerpo de 2 MB de `analyze-photo`.
- El asistente encendido. Faltaba la clave de Anthropic, y no se llamó a Anthropic.

## 3. Pruebas en el teléfono
*Pendiente:*
- monkey ×10 000;
- Maestro ×3 en claro y oscuro;
- entradas raras;
- velocidad;
- seguridad del teléfono.

## 4. Galería y videos
*Pendiente: `assets/ui/qa/encargo-58/`.*

## Parte teléfono (C57 S, candidata-22)

Resumen, lo más grave primero:
1. **Fuga de memoria:** sube de 149 a 937 MB en 2,5 h y vuelve a unos 150 MB al cerrar la app.
2. **Arranque en frío de 9,3 s.**
3. **«Guardar» en Crear alimento por enlace no cierra la pantalla.**
4. **Permisos de más en el APK:** `POST_NOTIFICATIONS` y `ACCESS_ADSERVICES_*` aparecen en el APK, aunque `app.config.ts` no los pide.
5. Sin cierres ni ANR.
6. Maestro: 53 de 54 pasos. El fallo restante es de la herramienta, no de la app.

Informe completo: [QA_58_TELEFONO.md](../assets/ui/qa/encargo-58/C57/QA_58_TELEFONO.md).
