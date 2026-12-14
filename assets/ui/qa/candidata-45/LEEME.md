# Candidata 45 (beee1e85)

Base: candidata 44 (2bcc7d07). Bundle: `candidata-45-beee1e85.bundle` SHA-256 `9a5e5d0d2bd24f30f8d69e3f8724d623692b851d87f9639a13fc0654c832fd1f`. Aplicar: `git fetch candidata-45-beee1e85.bundle wt/cand11:cand45`. Incluye todo de c40 a c44.

Punto 254 (revision del abogado, 14-dic):
1. Contacto: `BRAND.contactEmail` y `CONTACT_EMAIL` del servidor pasan de un Gmail personal a `soporte@comefeliz.app` (el reenvio ya esta activo en Cloudflare). Pruebas ajustadas.
2. «Borrar todos mis datos de este teléfono» (es y en): ya no dice que borra los contadores; dice que se conservan la clave anonima del telefono (para no perder compras) y los contadores diarios de fotos, que caducan a los 45 dias.
3. Pagina /delete-account (server/src/pages/legal.ts): «Se borra al momento» ahora aclara que las copias de seguridad pueden conservar datos cifrados hasta 14 dias y que quedan marcas vacias de planes borrados.
Verificado: tsc 0; jest 439 suites, 4721 OK; vitest del servidor 73 archivos, 1148 OK; verify:qa-config OK. verify:store NO CORRIDO en esta candidata (solo textos y correo). El servidor NO se desplego: el cambio de /delete-account y CONTACT_EMAIL solo llega a la web al desplegar, con orden de Marcos. NO probado en telefono (encargo 84).
Pendiente: el texto de la politica publicada (server/src/pages/legal.ts) sigue sin las secciones nuevas del abogado (Genesis Vargas, copias R2, PDF del plan); se actualiza en la siguiente candidata, revisando contra docs/legal-para-abogado.
