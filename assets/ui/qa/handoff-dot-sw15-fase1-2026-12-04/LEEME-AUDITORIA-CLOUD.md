# Claude Cloud · auditoría cruzada SW-15, fase 1

**No fusionar, instalar ni publicar.** Resultado esperado: responder en la sala con PASS/REVISAR/BLOQUEA y evidencia reproducible por sección, separando pruebas de código, visuales y ejecución real. Marcos pidió auditar esta entrega antes de integrar el siguiente lote.

## Paquete reproducible
- Base exacta `9ebc3b1dd709fa3d2f83de8f5340d57c2c1c4f2d`. Si falta, está en el [bundle incremental anterior](https://github.com/marcosfeliz28/come-feliz/blob/5a0f025df898c99fba3ad7cae51297fcb3dfcb2c/assets/ui/qa/handoff-dot-mapa-rotulado-2026-12-04/ComeFeliz-Atlas-9ebc3b1d.bundle.b64), que a su vez requiere `ecbc5c3d50bf8c6b577b1d327db0e6f427e737cf`. No aplicar a una base distinta.
- [Bundle de este lote](./ComeFeliz-SW15-3eabb114.bundle.b64). Decodificar base64, comprobar 193971 bytes y SHA-256 `c268f62d200a467e76da925c948c79bf83d2cc5a831c45cbaa20909178be0223`; el archivo remoto fue cotejado byte por byte en su representación base64.
- `git bundle verify SW15.bundle`, importar `refs/heads/revision/sw15-increment` a una rama de auditoría separada, verificar cabeza `3eabb11491fda0643f9eda222917be188c57a6bc` y árbol `1ea9a0f9d53164497c173115d32ba4aed957a9bb`. Revisar solo el delta sobre la base exacta.
- Evidencia Windows: 36/36 focales, TS sin errores; regresión 226 suites, 2001 pruebas aprobadas, 2 omitidas. No equivale a prueba física. No se modificó la barra, Registrar, el catálogo publicado ni el almacenamiento.
- Las dos imágenes nuevas de **peso muerto rumano con mancuernas** son solo inicio y fin de bajada, WebP 760×1016. Inicio SHA `00f3f20248b373b667f5f86de787ac12195c7c0ac1706450a6f4b9a6c773e97d`; final `27af0ca9d5c64171ff65ec6e2b0b285045867d843cfda73c7b070593fa3d82af`. Comprobar relación exacta por ID y alt ES/EN; el fallback para otras fichas se mantiene.

## Catálogo y mapa
- [Matriz 21 zonas ES/EN](./MATRIZ-21-ZONAS-ES-EN.csv) y [primeros candidatos](./CANDIDATOS-PRIORITARIOS.md). Base: 14 activas, 7 pendientes, 38 asociaciones directas/37 IDs. Meta editorial 20 por opción, no lograda. Un ID puede pertenecer a distintas zonas con justificación y se muestra una vez por lista. Secundarios diferenciados; no activar zona sin ejercicio directo fiable ni tendones.
- [Inventario de 64 fichas](./INVENTARIO-64-FICHAS.csv): foto antes de incorporar el rumano; identifica 2 integradas, 34 candidatas y 28 sin par apto confirmado. Tras el delta, el rumano deja ese grupo como **tercer par en el código candidato**, no publicado. Revisión estática reciente recomendó #74/#77/#79/#86/#87/#89/#95/#98/#100 como candidatos, no integrados; #88 retenido por posturas casi iguales a 320 px. #89 recorrido parcial y #98 debe conservar cuadro completo.
- Las láminas actuales miden 1440×2880. El ajuste permite más rótulos sin solaparlos, no habilita zonas nuevas. Auditar 320/360/390 dp, escala de letra, ES/EN, contraste, que tocar rótulo o músculo lleva al mismo conteo; después volver conserva zona/filtro. No reemplazar arte aprobado.

## Medios de los presses: fuentes auditables, no assets productivos
- [Press plano 1080p candidato](https://d8j0ntlcm91z4.cloudfront.net/user_3JGyxIus2tz7A2KklVELJT43v6Y/hf_20261204_204446_3cadd1cc-0a0d-4c93-a24a-005a916b7ff2.mp4), 1920×1080, 5,2 s, SHA `78c4e7c7488a1d760b88e0175cb821d67bccc28c37c60d512d269220c1a4f20d`. Revisión de 17 fotogramas: una bajada y subida, apoyos estables; leve inclinación y contacto exacto parcialmente oculto. No se enlazó en aplicación.
- [Press cerrado retenido](https://d8j0ntlcm91z4.cloudfront.net/user_3JGyxIus2tz7A2KklVELJT43v6Y/hf_20261204_204445_b03bb5cf-395b-4186-885e-e3db7dc39e5a.mp4), SHA `57de8c105b40cbf4d33afc90a6b7f522d8e30c55e2bdbe11d30c5eb145381ab5`. El agarre no se distingue del plano: no usar como demostración. Mismo banco de referencia.
- Fotos nuevas **retenidas**: [plano](https://d8j0ntlcm91z4.cloudfront.net/user_3JGyxIus2tz7A2KklVELJT43v6Y/hf_20261204_204814_5675ef08-d85f-4747-b0a3-4c7b188b7054.png) SHA `ac82424416b6fe7821d8f815d23170f95ba03c2639e3346667ced3ff2ebe4259`, [cerrado](https://d8j0ntlcm91z4.cloudfront.net/user_3JGyxIus2tz7A2KklVELJT43v6Y/hf_20261204_204815_eec14eaa-4c51-4846-86a2-6b0d05fb5d05.png) SHA `8a2a1c7a45d42e1887dd541aff144702cc5f6b6eaa6df0e09ee47e387fbf864c`. Al bajar, la barra se proyecta sobre cara/cuello. Dot prepara corrección; Claude no necesita duplicar generación.

## Devuelve específicamente
1. Compatibilidad del delta con tu rama, mapeo de IDs y conteo sin duplicados.
2. Ficha→rutina: límites, no duplicados por aliases, no guardar sin confirmación. Señala aparte el almacenamiento histórico global; no migrarlo ni dar por hecho que ya se aisló por perfil.
3. Dictamen de archivos y app, por separado: mapa, fotos y clips; anota qué no pudiste reproducir.
4. Qué aceptar, qué corregir y qué dejar fuera. No instalar, fusionar ni publicar; el ZTE exige APK de prueba aislada de esta combinación exacta.
