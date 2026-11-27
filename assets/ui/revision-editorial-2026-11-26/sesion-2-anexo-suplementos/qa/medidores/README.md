# Medidores originales del QA web del anexo

Copias byte a byte de los CJS conservados y ejecutados en `/workspace`, fijadas el 2026-11-27T13:42:44.294679+00:00. Responsable: **ChatGPT · Sesión 2**. No se reejecutó ningún medidor para esta incorporación; no se modificaron UI, imágenes, informes cerrados o preflights.

Hay **cinco CJS para cuatro fases**: F1 utilizó un medidor principal y un complemento. El SHA de las cinco copias coincide con su archivo original actual. F4 además coincide con el SHA del script registrado en su JSON final. Los informes F1–F3 identifican sus scripts, pero no registraron un hash del ejecutable en el momento de ejecución: estos hashes se fijan ahora, sin afirmar retroactivamente aquel registro.

| Fase | CJS original conservado | Medición de esa ejecución | SHA-256 de esta copia exacta |
| --- | --- | --- | --- |
| F1 | [qa-annex-independent.cjs](qa-annex-independent.cjs) | 80 ready, 240 estados, 16 configuraciones de catálogo, 28 regresos y dos observaciones del V2 original | `b54eaed7d5f2ff4501ef93c010af0756afbf56a2ada63e9ac1da5165b042e309` |
| F1, complemento posterior al principal | [qa-annex-extra.cjs](qa-annex-extra.cjs) | Literal de 512 entradas/13 lotes, diez comprobaciones de nombres/enlaces y veinte acciones de estados; lee y amplía el JSON del principal | `691b3664fecf977ddf1ec0802a93819cea48debb8729817f82ccc95868682283` |
| F2 | [qa-annex-freeze2.cjs](qa-annex-freeze2.cjs) | 80 ready, 80 avisos abiertos y siete regresos sobre alias/aviso ajustados | `056d3288789c86ee5fa666473094a83463b11ea6663ec261b9e1e8f34ea94550` |
| F3 | [qa-annex-freeze3.cjs](qa-annex-freeze3.cjs) | Retest dirigido de 16 ready Whey, sus 16 avisos y siete regresos tras retirar badge redundante; no reejecuta los 80 anteriores | `f77016fcd5335257793132b31ef81782beb3299d4b444929830b7d3a8f473d47` |
| F4, versión canónica final | [qa-annex-freeze4.cjs](qa-annex-freeze4.cjs) | Dieciséis pares F3 inyectado/F4: DOM, todas las propiedades CSS calculadas por elemento y geometría; dieciséis configuraciones de Fitoceramidas | `d7f58f51644d92aaf86cd5c1b431281df1396c3d5c832f4fad52f1b817d4234b` |

## Fuentes medidas y evidencia histórica

F1–F3 usan `191584d23a8a4dacf452bc7c91c1018ea431641b` como snapshot Git de datos al cotejar. Se mantiene como corte histórico; la confirmación posterior del nutricionista y la punta real `6a00241` están en [la actualización documental](../ACTUALIZACION-FUENTE-Y-REVISION-PROFESIONAL.md). No debe sustituirse el commit en estos originales para aparentar otra lectura.

| Fase y horario de medición UTC | JS / CSS medidos | Registro final de esa fase |
| --- | --- | --- |
| F1: `2026-11-27T12:31:21.048Z` a `2026-11-27T12:33:42.421Z` | JS `b905cef881c4ead015353634639a88159fc9bda38e51f9964c632f2122741c50`; CSS `eb2b1bd3b2b1c4f1fbab3d80a0e42b70e489a307edb7a3047d43ee37752b2e76` | [qa-web-independiente-congelacion-1.json](../historial/qa-web-independiente-congelacion-1.json), SHA `5f6b8aedc309c437250a720f57c34d620dfc6fcc93f40737aae7dd00654ad47b` |
| F2: `2026-11-27T12:37:25.789Z` a `2026-11-27T12:37:43.054Z` | JS `12bd54f05c4dbb8e5d08d121122e40be12a94c5751193de822131d122a68a843`; CSS `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18` | [qa-web-independiente-congelacion-2.json](../historial/qa-web-independiente-congelacion-2.json), SHA `227e7b22ebb6a7065f49bce7c181702e07010f4a6aa55133144f3f3faba872ba` |
| F3: `2026-11-27T12:51:40.501Z` a `2026-11-27T12:51:47.620Z` | JS `7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5`; CSS `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18` | [qa-web-independiente-congelacion-3-pre-confirmacion.json](../historial/qa-web-independiente-congelacion-3-pre-confirmacion.json), SHA `73ad6ce7f86dcddf6eb506132a3f7167959175799537715d5ba3a827dde30a1f` |
| F4: `2026-11-27T13:33:56.925Z` a `2026-11-27T13:34:24.725Z` | F3 inyectado `7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5` frente a F4 `af42b9a315dc08b9b57540f6f2937a79c817faf227af62c5b9e4c2a675a0df57`; CSS `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18` | [Delta F4 final](../delta-citas-phyto-no-regresion.json), SHA `9e5b742f5c80c0928ce696b12e00ecd74b15e69bb385c5bcc664d588b61d9746` |

Los mapas completos de inputs, antes/después y variantes, están en esos JSON. F1/F2 no son los inputs actuales del anexo: reproducirlos requiere restaurar **su conjunto completo de archivos** en una copia aislada, no ejecutar el script antiguo contra F4 y llamar histórico al resultado. La existencia del medidor no acredita que todos los snapshots históricos de UI estén archivados íntegros. Para F3/F4 sí se conserva el JS F3 exacto en [el historial de fuentes](../historial/fuentes-f3/anexo.js), junto a su congelación, y el conjunto final en [versiones-fuentes.json](../versiones-fuentes.json).

F4 copia el medidor final con claves CSS ordenadas. Los [dos intentos previos de serialización](../delta-citas-phyto-no-regresion.md) están preservados como resultados y su rectificación está explicada; esos ejecutables previos no se conservaron como archivos separados y no se inventan ahora. El criterio al 200 % es reflujo sin desborde, no ausencia de viudas.

## Adaptación a otra máquina y límites de reproducción

Los archivos se copian **sin modificar** sus rutas originales. Para reproducir una medición, crear una copia de trabajo del medidor y un checkout/servidor aislados; conservar intactos estos originales y sus hashes. Revisar en esa copia:

- `/workspace/come-feliz-visual`: raíz del repositorio fijada en todos los scripts. Los subdirectorios del anexo y V2 se derivan o se escriben a partir de ella.
- `http://127.0.0.1:8765/`: servidor HTTP que debe servir la raíz correcta del checkout. El interceptor F4 debe seguir apuntando al JS de ese mismo anexo. No activar enlaces externos durante la prueba.
- `/usr/bin/chromium`: ejecutable Chromium local; la versión del motor, sistema y fuentes puede afectar geometría/estilos. Se usó Playwright, DPR 2 donde lo declara cada script y movimiento reducido. El complemento F1 conserva exactamente sus opciones originales, sin atribuirle opciones que no declaró.
- `require('playwright')`, Node y `git`: dependencias disponibles en la sesión original. Su resolución depende del entorno; estas copias no instalan paquetes ni incluyen binarios. El checkout debe conservar los commits Git citados.
- Los paths de lectura `qa/procedencia-catalogo.json`, `datos-catalogo.js`, el índice y los archivos V2 deben resolver al snapshot que se quiere medir. F4 necesita además el JS F3 preservado.

**Los medidores escriben resultados:** F1/F2/F3 guardan `qa/qa-web-independiente.json`, el complemento F1 lee y amplía ese archivo, y F4 guarda `qa/delta-citas-phyto-no-regresion.json`. No ejecutarlos sobre el paquete cerrado. Cambiar la ruta de salida en una copia adaptada y comparar sus hashes con el original antes de usarla. Ninguno contiene una llamada de screenshot ni genera PNG/PDF.

Los CJS reproducen las **mediciones base**, no toda la consolidación documental: los anexos de historia, confirmación del dueño, selección de cohortes, cotejo adicional de hashes de capturas y explicación del criterio se agregaron después a los informes. Ejecutar un CJS no regenera automáticamente los MD ni todos esos metadatos. Los informes finales enlazados conservan qué se midió, qué se añadió después y sus límites; no se sustituyen por resultados nuevos.

[SHA256SUMS de las cinco copias](SHA256SUMS.txt). Esta carpeta no activa pruebas, no autoriza integración y no acredita app, teléfono, contraste completo, validación clínica o aprobación visual.
