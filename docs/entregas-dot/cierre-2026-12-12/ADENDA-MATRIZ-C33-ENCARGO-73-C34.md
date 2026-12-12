# Adenda a la matriz C33 · Encargo 73 (C34), 12 dic. 2026

La [matriz original de 100 puntos C33](https://drive.google.com/file/d/1NoSR8JdDA5COQ6-4A6j2OuzwZjqkz9hB/view), SHA-256 `20d25845bf02821aba252dc033c3d2c0ef7434d54095661b189b740c2d1816ea`, conserva sus resultados y la fe de erratas histórica del OUKITEL: 9 mediciones válidas de 10 arranques iniciados en C22. No se trasladan pruebas de C34 a C33 ni se trata esta adenda como actualización de la puntuación de la matriz.

## Qué ejecutó la PC y qué verifiqué documentalmente

La PC reporta C34 en ZTE y OUKITEL en el [commit 49633f2b](https://github.com/marcosfeliz28/come-feliz/commit/49633f2b817ea78a9bf3720446e58eeb1368ffc0). La versión C34 esperada es `fe3d4a3db753011ac0bc36a901545f0dc93efbba`, árbol `97edf2b19a9a3ba841ae06f97a479b8b3c968962`. Dot cotejó [CSV fijado](https://github.com/marcosfeliz28/come-feliz/blob/49633f2b817ea78a9bf3720446e58eeb1368ffc0/docs/QA_ZTE_62.csv) (blob `6179e5e961b9be39598d39803c8987caed5027bd`) con la plantilla: 62/62 números e IDs, en orden; todos los archivos nombrados se resuelven a rutas únicas del commit. No reinstaló, reprodujo pruebas ni confirmó los binarios o las huellas completas de cada captura. Los 16 caracteres que acompañan cada nombre en el CSV son prefijos, no SHA-256 completos.

| Procedencia de archivos citados | PASA | FALLA | NO PROBADO |
|---|---:|---:|---:|
| Carpeta ZTE | 13 | 0 | 6 |
| Carpeta OUKITEL | 11 | 3 | 15 |
| No cita archivo | 0 | 0 | 14 |
| **Total reportado** | **24** | **3** | **35** |

Es procedencia del archivo, no una matriz por teléfono ni 24 pases físicos del ZTE. Algunas referencias son resultados de Jest obtenidos en PC; no equivalen a gestos, voz, consolas ni compras reales. El exacto detalle por fila queda en el CSV.

## Hallazgos y límites

- **P-014 / fila 1 (OUKITEL):** el árbol de accesibilidad muestra cinco switches internos sin nombre en Recordatorios y uno en Guía, además de los correspondientes nodos con nombre. No se probaron gestos ni audio real de TalkBack.
- **L1-15 / fila 10 (OUKITEL):** Coach → Suplementos, en frío, tarda unos 12–14 s tras un solo toque; un segundo toque puede caer en la pantalla de destino. El recorrido cálido lista → detalle pasó 5/5 y es diferente. Claude puede verificar la corrección con ambos teléfonos y registrar por separado medición fría y cálida.
- **L3-04 / fila 16 (OUKITEL):** la fecha de revisión no aparece en las fuentes de whey. El [inventario fijado](https://github.com/marcosfeliz28/come-feliz/blob/49633f2b817ea78a9bf3720446e58eeb1368ffc0/assets/ui/qa/qa-zte-62/oukitel/r16_checkedAt_conteo.txt) reporta 0 campos `checkedAt` en 13 tandas; el render con datos de prueba sí funcionó. No rellenar con la fecha de la ficha bilingüe ni inferir revisión profesional.
- **P-245 / fila 62 (ZTE):** visibilidad del título «Reducir movimiento» y círculo GV a los tamaños citados; no prueba freezeOnBlur, ahorro de memoria ni estabilidad general. Reporta palabras partidas y pérdida de etiquetas de la barra a escala 2,0.
- **P-228 / fila 52 (ZTE):** fotos de press de piso presentes, sin botón de video; no sustituir por press en banco.
- **Privacidad L1-11:** P-222 solamente valida el aviso de estimación de foto mostrado en pantalla. P-234 es parcial y el APK QA no representa las declaraciones, permisos o comportamiento del binario firmado. P-230/P-235 siguen sin prueba de iPhone. Tampoco es prueba de borrado sin recibo, [puerta C34](https://github.com/marcosfeliz28/come-feliz/blob/9ab67fa2f58600f1f6a9fe7a379377dee5ca6ff4/docs/entregas-dot/cierre-2026-12-12/PUERTA-PRIVACIDAD-C34-L1-11.md). Nada publicado ni integrado.
