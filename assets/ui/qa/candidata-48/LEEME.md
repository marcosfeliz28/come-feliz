# Candidata 48 (98b6d405) — solo servidor (paginas publicas)

Base: candidata 47 (30eb837d). Bundle: `candidata-48-98b6d405.bundle` SHA-256 `cd5eb763dd1ed46f28d80a80353ff08ec68173253178bff8db3ded571efd3696`. Aplicar: `git fetch candidata-48-98b6d405.bundle wt/cand11:cand48`. La app no cambia.

Punto 254, parte 2 (politica de privacidad y terminos publicados, `server/src/pages/legal.ts`, espanol e ingles):
1. §8 (cuanto tiempo guardamos): nueva linea de la copia diaria de seguridad del servidor (14 copias; lo borrado puede seguir hasta 14 dias; PDF y fotos de revision no van en ellas).
2. §11 (como borrar): parrafo nuevo con lo que conserva el borrado (clave anonima del telefono y contadores de fotos), el plazo de 14 dias en las copias y las marcas vacias de planes borrados.
3. Contacto (politica y terminos): se agregan `privacidad@comefeliz.app` (privacidad y borrado) y el correo de soporte y devoluciones.
Ya estaban bien y no se tocaron: coaches Marcos Feliz y Genesis Vargas, chat y PDF del plan (plazo con CHAT_GRACE_DAYS).
Verificado: tsc del servidor 0; vitest 74 archivos, 1154 OK. NO desplegado: las paginas cambian en la web solo al desplegar el servidor, con orden de Marcos (junto con la 45, la 47 y su migracion 0025). Lo que dice el abogado como [CONFIRMAR]/[CAMBIO] ya esta resuelto o contestado en docs/legal-para-abogado/RESPUESTAS-A-LAS-2-REVISIONES-DE-CODIGO.md; el numero de WhatsApp sigue pendiente de confirmacion de Marcos.
