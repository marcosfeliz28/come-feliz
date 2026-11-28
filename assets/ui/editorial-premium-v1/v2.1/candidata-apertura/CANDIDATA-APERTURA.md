# Candidata única · apertura posterior con mancuernas

**Estado:** candidata visual para revisión de Marcos; no aprobada, no integrada ni avalada técnicamente por el coach. ID exacto `apertura-posterior-con-mancuernas`; el catálogo `src/data/own-exercises.json` de Claude (`61560b0d`) dice «Apertura posterior con mancuernas», equipo `mancuerna`, músculos «deltoides posteriores, espalda alta». La interfaz vigente localiza el equipo como «Mancuerna». No se generaron las otras dos miniaturas faltantes.

## Fuente y archivo

- Fuente: **una** generación con ChatGPT Imagen integrado, desde prompt textual para el ID exacto, sin foto externa ni retrato de Marcos. Se cotejó con `GUIA-FOTOS-FALTANTES-ESPALDA.md`, `assets/AGENTS.md`, prompt maestro, recordatorio y la foto editorial V2.1 `media/remo-inclinado-con-mancuernas.png` como referencia de estudio; **no es un fotograma** ni una edición de ese remo.
- Original separado: `apertura-posterior-con-mancuernas-candidata.png`, 1254 × 1254 RGB, 2,031,365 B, SHA-256 `7d670e6f1382341cab680ae7225379f01815fa825de741ec166102782e5de004`.
- Exportación móvil derivada de ese mismo PNG: `apertura-posterior-con-mancuernas-candidata-384.webp`, 384 × 384, 15,180 B, SHA-256 `e1205f8754440102f8c129cf0f223265071e04f458ed39ffaf90d85a00d674ad`. El original no se sustituyó.
- Prueba de escala editable `preview.html` + `render.py`: 320/390 px, claro/oscuro; fotografía a 90 × 90 y 104 × 100, con nombre/equipo fuera de la foto. Los cuatro PNG `preview-{light,dark}-{320,390}@2x.png` son capturas web de una fila aislada, no pantalla real ni activo de app. HTML final SHA-256 `4e487e84076836684aa7a4c867a8e0035b73baf158b3e9b7222da1b0cde9b6ce`.

## Triple revisión de los bytes finales

| Pase | Responsable | Dictamen y evidencia |
| --- | --- | --- |
| Autor técnico | ChatGPT diseño | **PASS como candidata**: cotejó ID/equipo, abrió PNG original y cuatro capturas; ambas mancuernas, manos, brazos, rodillas y pies están en cuadro. La bisagra de cadera y los brazos abiertos distinguen la apertura del remo; no hay banco ni texto/marca en foto. SHA del original y WebP arriba. `render.py` confirmó decodificación, carga de IBM Plex Sans, tamaño CSS y ausencia de desborde web. |
| Editorial independiente | `apertura_editorial_qa` | **PASS como candidata visual** sobre ambos SHA de foto y HTML final: piel, tela, mancuernas, anatomía y luz aceptables; revisó 320/390 en claro/oscuro. Observación no bloqueante: fondo/luz algo más claros que la referencia V2.1. |
| Producto independiente | `apertura_product_qa` | **PASS como candidata aislada** sobre mismos SHA: ID, nombre ES, equipo «Mancuerna», postura y dos pesas reconocibles a 90 × 90 y 104 × 100; no hay recortes ni choque de texto. Reejecutó render y abrió cuatro vistas finales. |

Se corrigió el rótulo de equipo del preview de «Mancuernas» a «Mancuerna» y la ruta local de IBM Plex Sans y ambos revisores repitieron el pase sobre los nuevos bytes de HTML/capturas; PNG/WebP permanecieron intactos. No se observó duplicado del ID en las ocho fotos V2.1. El coste de créditos **externos** fue cero al usar la herramienta integrada; el coste interno no fue informado. Estas pruebas son de archivos y navegador local: faltan aprobación de Marcos, revisión de técnica por el coach, integración de Claude, app y teléfono. Claude **no debe instalar** la candidata por esta entrega.

