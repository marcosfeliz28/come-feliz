# Cómo se protege y se restaura la base de datos del servidor (Come Feliz)

**Para:** Marcos Feliz (sin términos técnicos). **Escrito:** 11 de diciembre de 2026. Solo documentación: no se tocó
Cloudflare, no se gastó nada y aquí no hay ninguna clave.

## 1. Qué protege tu base de datos

La base de datos del servidor se llama `come-feliz` (Cloudflare D1). Tiene dos protecciones:

1. **Time Travel (automático):** Cloudflare guarda el historial de la base y permite «volver a cómo estaba a tal hora»
   o a un punto marcado (un *bookmark*, o marcador). No cuesta nada extra.
2. **Marcador manual antes de cada despliegue:** antes de tocar el servidor, Claude anota un marcador. Los reales:
   - 9 de diciembre de 2026 (`docs/DESPLIEGUE-HECHO-2026-12-09.md`):
     `000024cd-00000000-0000513c-6b2ed923a19f98873f364f9e1df4e3c7`
   - El plan del 7 de diciembre (`docs/DESPLIEGUE-SERVIDOR-2026-12-07.md`, paso B2) manda anotar el marcador justo antes
     de migrar y, como último recurso, un archivo de respaldo (B1, `d1 export`). **Ese documento no trae un marcador
     escrito:** es una receta; el real quedó en el documento del 9.

### Cuántos días hacia atrás (corrección importante)

Según la documentación oficial de Cloudflare, leída el 11-12-2026
(<https://developers.cloudflare.com/d1/reference/time-travel/>): **plan Workers Free = 7 días; plan Workers Paid = 30 días.**
Lo de «30 días gratis» **no es correcto**: los 30 días requieren el plan de pago de Workers. Qué plan tienes tú: **por confirmar**
(Claude puede mirarlo en el panel cuando lo pidas). Si es Free, tienes solo 7 días, y un daño descubierto más tarde no se
podría deshacer: por eso conviene el respaldo por archivo (sección 6).

## 2. Qué hace restaurar (léelo antes)

- **Reescribe la base entera en el sitio** y las consultas en curso se cancelan.
- Se pierde **todo lo escrito después** del punto elegido (cuentas, compras, mensajes nuevos). Hoy (9-12-2026) la base
  estaba casi vacía (0 cuentas); cuando haya usuarios, eso cambia.
- Cada restauración devuelve un marcador nuevo que permite **deshacerla**. Se anota siempre.
- Una restauración no cuesta nada extra.

## 3. Pasos exactos para Claude (restaurar de verdad)

Fuente: documentación de Cloudflare D1 Time Travel (URL de arriba, leída el 11-12-2026) y los documentos de despliegue del repo.
Se necesita Wrangler 3.4 o superior y el token de Cloudflare ya guardado como Network secret (nunca en el chat).

1. **Parar y avisar:** confirmar con Marcos qué pasó y a qué hora estaba bien. No hacer nada sin su «sí».
2. **Ver el estado actual y anotarlo:** `npx wrangler d1 time-travel info come-feliz`
   (da el marcador de ahora, que servirá para deshacer).
3. **Elegir el punto:** o bien el marcador de antes del despliegue, o una hora:
   `npx wrangler d1 time-travel info come-feliz --timestamp="2026-12-09T12:00:00+00:00"` (ejemplo; hora UTC).
4. **Si el problema vino de un despliegue del Worker:** primero `npx wrangler rollback <versión anterior>` y después restaurar
   la base (el Worker nuevo no funciona con una base anterior a las migraciones 0019–0024; ver `DESPLIEGUE-SERVIDOR-2026-12-07.md`).
5. **Restaurar:** `npx wrangler d1 time-travel restore come-feliz --bookmark=<MARCADOR>`
   (o `--timestamp=<hora>`). Wrangler pide confirmar con `y`.
6. **Anotar el marcador nuevo** que devuelve (para deshacer) en `docs/` junto con la hora.
7. **Comprobar:** `npx wrangler d1 execute come-feliz --remote --command "SELECT COUNT(*) FROM d1_migrations"` y contar filas de
   las tablas principales; probar un endpoint de salud del Worker. Ojo: un marcador puede avanzar solo por mantenimiento de
   Cloudflare sin que cambien datos; comparar filas, no solo marcadores.
8. **Informar a Marcos** en lenguaje simple: a qué punto se volvió, qué datos se perdieron, y cómo deshacerlo.

## 4. Qué NO hacer

- No restaurar «por si acaso» ni sin el sí de Marcos: borra lo escrito después del punto.
- No restaurar sin anotar antes el marcador actual (es el botón de deshacer).
- No borrar ni recrear la base `come-feliz` (se pierde el historial de Time Travel).
- No importar un archivo SQL sobre producción sin vaciarla antes; preferir siempre Time Travel.
- No pegar tokens o claves en el chat, en un archivo ni en un correo.
- No probar cosas sobre la base de producción: para ensayar, usar una copia (sección 5).
- No restaurar un marcador fuera de la ventana (7 o 30 días): no funciona.

## 5. Cómo ensayar una restauración en una copia temporal

Time Travel **todavía no puede clonar** una base (documentación de Cloudflare), así que la copia se hace con un archivo,
como se hizo el 9-12-2026 (`DESPLIEGUE-HECHO-2026-12-09.md`, paso 2):

1. `npx wrangler d1 export come-feliz --remote --output=copia.sql`
2. `npx wrangler d1 create come-feliz-ensayo` y `npx wrangler d1 execute come-feliz-ensayo --remote --file=copia.sql`
3. En la copia: `time-travel info come-feliz-ensayo`, hacer un cambio de prueba, y practicar
   `time-travel restore come-feliz-ensayo --bookmark=...`; comprobar que el cambio desaparece y que el marcador de deshacer funciona.
   (La copia es nueva, así que su historial empieza cuando se crea.)
4. Al terminar, borrar la copia `come-feliz-ensayo`. El archivo `copia.sql` no se sube al repositorio (puede tener datos de personas).

## 6. Lista para ti (5 líneas)

1. Confirmar con Claude qué plan de Workers tienes (Free = 7 días, Paid = 30 días): **por confirmar**.
2. Antes de cada despliegue, pedir a Claude que anote el marcador (como el del 9-12-2026).
3. Si algo se ve raro: avisar a Claude con la hora aproximada y **no** pedir restaurar hasta que explique qué se perdería.
4. Cuando haya usuarios reales, pedir un archivo de respaldo (`d1 export`) cada semana o antes de cambios grandes.
5. Una vez al trimestre, pedir un ensayo de restauración en copia temporal (sección 5).
