# Ficha por imagen · Ajustes · teléfono premium · 01

- **ID/uso:** Nueva candidata fotográfica 12; cabecera de Ajustes. No reemplaza la imagen 10 aprobada, ni se integra hasta aceptación explícita de Marcos.
- **Archivo referencia aprobado:** `../revision-editorial-2026-11-26/aprobados/10-ajustes-objetos.png`, 1536 × 1024 px, SHA-256 registrado abajo.
- **Encaje de producto:** la app vigente muestra la foto en una banda de 190 pt de alto; conservar elementos reconocibles a un recorte panorámico aproximado de 1.6:1.
- **Objetivo:** mejorar legibilidad óptica y presencia del teléfono como objeto premium, respetando la piedra clara, bosque, lino y terracota de la pieza aprobada. Realismo fotográfico, profundidad óptica por luz/material, no render plástico.
- **Detalles permitidos:** teléfono genérico sin marca; acabado de vidrio/cerámica verde bosque, marco metálico preciso, bordes limpios, cámaras legibles, sombras de contacto; vaso de vidrio pesado y cuaderno textil como referencias secundarias.
- **Exclusiones:** logo, marca/modelo identificable, texto en pantalla, cara/persona, candado dentro de la foto, falsos datos o UI en pantalla, exceso de metal especular, HDR, luces neón, halo, apariencia infantil.
- **Cuatro inspecciones:** composición; geometría/cámaras; materiales/reflejos/contacto; recorte, detalle y coherencia con original.
- **Criterio:** a tamaño completo debe verse más nítido y con materiales mejor resueltos que el original 10; en recorte móvil, el teléfono sigue reconocible, ocupa el foco y no invade navegación/texto.
- **Estado:** ficha releída antes de generación; candidata pendiente de autores/edición, revisión editorial, revisión producto y aceptación de Marcos.

## Lectura y hashes previos a la producción

- `.agents/skills/come-feliz-editorial/SKILL.md` `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab`
- `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` `f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456`
- `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` `c358f09f31067112df9093ad9132f8e30033f04538be0b4d33b107ea2967666a`
- `assets/ui/COME-FELIZ-IMAGE-AUDIT.md` `5fa85dd3a706d97685b9899e52c647a6c670c61965d11debb2972454796c9702`
- PNG aprobado 10, `aprobados/10-ajustes-objetos.png` `11100048228fb3cfd4b4261a4cee9f5cf27c4cd5138a49b3164f6c79e627bed6`
- WebP de app, `ajustes-objetos-1024.webp`, `30b754067f574312066e2409ccd243d3001af2f96c77306e9a179e09f2d5be3e`
- editorial V1 direction `33ac9fe0187a2ca6daec02de2b5105fe7f7fc698`

## Resultado de generación y pase del autor

- Candidata: `fotos/ajustes-12-telefono-premium-v1.png`.
- Original generado preservado en `/workspace/generated_images/exec-22566cea-efa8-4420-912c-07567b014140.png`.
- Dimensión/archivo/hash: registrar desde `file` y `sha256sum` de este PNG al cerrar.
- Autor, revisión ampliada: teléfono separado con marco metálico visible, cámara y lentes con detalle más legible, textura mate, sombra de contacto. No contiene marca, texto ni persona. Cuatro criterios del autor: (1) composición conserva la escena editorial; (2) cámaras y cuerpo completos, sin deformidad evidente; (3) vidrio/piedra/lino/metal con separación material clara; (4) recorte a tamaño de cabecera y prioridad del teléfono requieren pase independiente antes de dictamen final.
- **Dictamen autor:** candidato prometedor, en revisión; no aprobado para integración. El contraste del borde metálico y lo reconocible del teléfono en el recorte a móvil necesitan corroboración independiente.

## Ciclo de candidata v1 · cerrado como REVISAR

- Candidata v1 SHA `50dd046e8daeb167ff03a4ba5c8f5307857b582f6f4326e3a3529dc586bfe919`; dimensiones 1536 × 1024 RGB.
- **Revisor editorial independiente:** REVISAR. Mejoran borde metálico, separación de lentes/flash, sombras y microtextura sin deformidad evidente; el módulo de cámara cuadrado con tres lentes en triángulo se asocia fuertemente con una línea de teléfono comercial identificable. Además, los encuadres actuales de tema oscuro 390 y claro pueden cortar la base/puerto.
- **Revisor de producto independiente:** REVISAR. En el recorte claro 320–390 conserva las cámaras y puede cortar base; oscuro 390 recorta base/puertos. No se ha probado en teléfono. Recomienda geometría de hardware menos asociable, recuperar margen inferior y validar encuadre.
- **Cierre del autor:** no usar v1; iterar la misma pieza para resolver referencia de marca y recorte. Original aprobado 10 intacto. Este estado no implica aprobación de la candidata siguiente.

## Ciclo de candidata v2 · corrección solicitada

- Releer la ficha y los cuatro documentos normativos antes de crear cada revisión.
- Cambio de encuadre: subir el teléfono dentro de la composición con espacio de seguridad debajo; el cuerpo completo y la base deben quedar dentro del área vertical central aprox. 80 % para que funcione en banda oscura/clara a 390 sin ocultar vaso.
- Cambio anti-marca: teléfono mirando hacia arriba, pantalla de vidrio apagada o con reflejo de ventana neutral; sin isla trasera de cámaras reconocible, sin notch o hardware que cite un modelo. Canto de metal mate y superficie verde bosque para conservar calidad premium.
- Revisar nuevamente el archivo completo, proporciones/materiales, recortes de 1,6:1 y temas 320/390; comparar contra v1 y el aprobado 10. Ciclo de tres revisores vuelve a iniciar sobre el SHA final.

## Ciclo de candidata v2 · dictámenes independientes

- Candidata v2 SHA `3aa743efc0b35786d8d995d5bc2d1a895358bde26124f95d7a692c3214c0f7c0`; 1586 × 992 RGB (1.5988:1). Original preservado en `/workspace/generated_images/exec-7672cc09-a59f-4c97-a3f6-5d2b65e38593.png`.
- **Autor:** PASS de composición/materiales en el archivo. Pantalla apagada y reflejo coherente, marco y mandos laterales legibles, superficie oscura con sombra de contacto, no se aprecian logos ni cámara identificable. Contraste/microtextura coherentes con la foto aprobada. **Caveat:** terminar la vista de producto con foco de recorte adecuado en claro a 390.
- **Editorial independiente (auditoria_imagenes_b): PASS de foto; REVISAR recorte integrado claro 390.** Verificó hash, dimensiones, referente 10, pantalla/genérico sin marca, textura, sombra y el ratio 1,6. Los componentes de integración actual con inset corto pueden cortar base.
- **Producto independiente (auditoria_paridad): REVISAR limitado al recorte claro 390; PASS de identidad.** Su modelo de `CoverPhoto` encontró y≈66–839 con foco actual en claro 390/inset 0, cortando unos 56 px de la base; claro 320 y oscuro 320/390 la conservan. No hay prueba nativa.
- **Reverificación autor:** el PNG fuente completa la pieza fotográfica con PASS editorial, pero la cabecera que la use debe definir `focusY≈0.60` a 390 claro y recapturar el recorte; en la maqueta se probará esa variante sin cambiar pixeles. La base fotográfica permanece candidata y no integrada. El teléfono/vaso/port permanece sin aprobación de Marcos.
