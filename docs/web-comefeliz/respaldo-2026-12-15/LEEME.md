# Respaldo previo a publicar comefeliz.app · 15-dic-2026, 13:22 UTC

Tomado **antes** de cualquier cambio, con la orden de Marcos de publicar la portada de ChatGPT (`chatgpt/visual`, commit `4e1c3636fcb75d63bd7921cc306a24ff163484ab`, `assets/web-comefeliz/publicacion/index.html`, SHA-256 `dba32a5ac5df98fc8ff13408d5aa13f076c8b4ef0e8680615ac3b61652a68830`).

## Estado encontrado
- Cuenta de Cloudflare `875b3a7f9fedd9dc99ac6fe723ad8dd5`, zona `comefeliz.app` (`3f0c4a89482e2e80b750b31690cc4ae4`), activa.
- **La raíz `comefeliz.app` y `www` no tenían alojamiento web**: ningún registro A, AAAA ni CNAME; no había nada publicado que sustituir. Solo correo (MX de Email Routing, SPF, DKIM) y `api.comefeliz.app`.
- `api.comefeliz.app` es el Worker `come-feliz-server` (dominio personalizado `9e9f91b8…`), que sirve la API y las páginas `/privacy`, `/terms`, `/support`, `/data`, `/delete-account`. No se toca.
- El proyecto de Pages `marcosfeliz-v5-preview` sirve `marcosfeliz.com`: otra marca, no se toca.

## Archivos
- `zona-comefeliz.app.bind.txt`: exportación BIND de la zona.
- `dns-registros.json`: los 6 registros con su `id` (para restaurar).
- `worker-dominios.json`: dominios personalizados del Worker.

## Cómo volver atrás
1. En Cloudflare → DNS, borrar los dos registros CNAME `comefeliz.app` y `www` que apuntan a `come-feliz-web.pages.dev`. La zona queda exactamente como en `dns-registros.json`.
2. (Opcional) Pages → `come-feliz-web` → borrar el proyecto.
El correo (MX, SPF, DKIM) y `api.comefeliz.app` no se tocan en ningún paso.

## Estado de la publicación (15-dic-2026, ~14:00 UTC): DETENIDA ANTES DE HACERSE PÚBLICA
Marcos ordenó publicar el commit `4e1c3636`. Antes de activar el dominio se encontró que la sesión principal (Fable, `REVISION-PROTOTIPO-2-FABLE.md`, 04:45) había marcado esa portada como **no publicable**: el video de la sentadilla muestra a un hombre generado con IA, el kcal del salmón («300 kcal») no coincide con la app (206 × 1,5 = 309), no aparece el cargo de Marcos, y las páginas legales de `api.comefeliz.app` mencionan WhatsApp y compras. La revisión 4 (`57969d47`) aceptó solo el prototipo privado y aclara que «no es un permiso de publicación».

Hecho en Cloudflare:
- Creado el proyecto Pages `come-feliz-web` (gratuito), **sin ningún despliegue y sin dominio**: solo existe `come-feliz-web.pages.dev`, vacío.
- Creado y **borrado** un almacén KV temporal (`tmp-publicar-web-borrar`, vacío).
- **No** se tocó el DNS (la zona sigue igual que en `dns-registros.json`), ni el Worker `come-feliz-server`, ni `marcosfeliz.com`, ni la app.

Para retomar: decidir qué archivo se publica, corregir lo anterior y dar la orden. El respaldo de arriba sigue vigente.
