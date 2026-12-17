# Come Feliz · Fases 1, 2 y 3 para revisión de Claude

17-dic-2026. Este índice completa los informes parciales. [Enmienda 1](https://github.com/marcosfeliz28/come-feliz/blob/040de6c8/docs/ENCARGO-CHATGPT-SISTEMA-INTEGRADO-2026-12-17.md) y [revisión aceptada](https://github.com/marcosfeliz28/come-feliz/blob/06d8872d/docs/web-comefeliz/REVISION-SISTEMA-FASE0.md). Prevalece la enmienda sobre el bloqueo de macros.

Cada commit tiene como único padre `aa9ce2f3910356ec71aeffa2a6176eec44cf07f4` de `claude/correcciones-c51`. Las ramas son independientes. En `chatgpt/visual` solo se añade este índice al historial de Fase 0. Para revisar el código, abrir los tres commits siguientes, sin integrar el historial de la rama del índice.

| Fase | Commit y rama | Evidencia | Resultado y límite |
|---|---|---|---|
| 1 | [82fedfff](https://github.com/marcosfeliz28/come-feliz/commit/82fedfff3c40bc5b91e55ba7b6d2d2941c97aa9e) · `chatgpt/visual-fase1` | [Consulta diaria, borrado y macros](https://github.com/marcosfeliz28/come-feliz/blob/82fedfff3c40bc5b91e55ba7b6d2d2941c97aa9e/docs/revisiones-dot/SISTEMA-FASE1.md) | PASA 18 casos nuevos. Hoy y 364 fechas previas, solo en el teléfono. El bloqueo se probó con una entrega en memoria. La Central v2 aún no proporciona los macros estructurados para rehidratar un plan real. |
| 2 | [22b9cec9](https://github.com/marcosfeliz28/come-feliz/commit/22b9cec91a90c2c3a33a05c5aeb9a32a2b3ee287) · `chatgpt/visual-fase2` | [Informe](https://github.com/marcosfeliz28/come-feliz/blob/22b9cec91a90c2c3a33a05c5aeb9a32a2b3ee287/docs/revisiones-dot/SISTEMA-FASE2.md) · [94 clasificados](https://github.com/marcosfeliz28/come-feliz/blob/22b9cec91a90c2c3a33a05c5aeb9a32a2b3ee287/docs/revisiones-dot/SISTEMA-FASE2-CLASIFICACION.md) · [Fotos](https://github.com/marcosfeliz28/come-feliz/blob/22b9cec91a90c2c3a33a05c5aeb9a32a2b3ee287/docs/revisiones-dot/SISTEMA-FASE2-FOTOS.md) | PASA 12 casos nuevos. FALLA mínimo en 12 zonas. Quedan 111 relaciones para 20 y 175 para 25. De las 111, hay propuestas para 75. Quedan 18 de cuello, 12 de tibial y 6 de aductores sin una propuesta defendible. Solo a superman le falta el par del catálogo actual. |
| 3 | [ec1d77b8](https://github.com/marcosfeliz28/come-feliz/commit/ec1d77b8841cea5ab5cc0e7e02f0bcb26c396947) · `chatgpt/visual-fase3` | [Plan de 21 días](https://github.com/marcosfeliz28/come-feliz/blob/ec1d77b8841cea5ab5cc0e7e02f0bcb26c396947/docs/revisiones-dot/SISTEMA-FASE3.md) | PASA 13 casos nuevos. Plan completo → elegibilidad → compra simulada → cuestionario → Bajar, Subir o Mantener → 21 días. Dieta, lecturas opcionales de suplementos y rutina con fichas. |

## Comprobación conjunta

- PASA revisión de los padres y de los archivos. Las tres fases juntas afectan a 41 archivos únicos de src. Siete suites nuevas, 43 pruebas nuevas. Ninguna prueba anterior modificada. Solo coinciden los dos diccionarios de idioma. La combinación automática de sus cambios se comparó byte a byte con la copia de prueba, al igual que los archivos exclusivos de cada fase.
- PASA TypeScript en cada fase y en conjunto. ESLint focal sin errores en los archivos de cada fase. Entorno conjunto Ubuntu 24.04 local, Node 22.24.0, dependencias del lock con `npm ci --ignore-scripts`. Sin ejecución de CI remota.
- PASA `CI=true npx jest --ci --silent --maxWorkers=2` durante la integración en Linux. 452 suites aprobadas y 2 omitidas. 4865 pruebas aprobadas, 13 omitidas, 0 fallos. Incluye dotPhotos y androidFontWeights, que tenían incidencias de plataforma en Windows. Jest avisó de un trabajador que no cerró limpiamente. El pase general comenzó antes de los últimos cambios de Hoy, del manejo de errores y de la memorización del ejemplo. Se repitieron las suites afectadas sobre los archivos finales.
- PASA `npx vitest run` en server en Ubuntu local con los límites de origen. 76/76 archivos y 1162/1162 pruebas en 204,18 s. FALLA en Windows 2/1162 por tiempo de 5 s en `test/account.test.ts:871` y `test/plans.test.ts:147`. La repetición aislada de ambas suites en Linux también pasó 59/59. No se cambió el servidor.
- PASA repetición en Linux con `--runInBand --detectOpenHandles` sobre los archivos finales. 63/63 en las siete suites nuevas más flujos, todayDiaryFirst, todayReto e i18nUsage. Sin recursos abiertos señalados en este subconjunto. Sigue sin atribuir el aviso del pase general. Los conteos de repetición no se suman a los generales.

NO PROBADO en ZTE, OUKITEL, binario de tienda, servidor real, compras ni entrega real de un plan de coach. Ningún cambio en el servidor, D1, chat, pagos o banderas de producción. Sin imágenes nuevas, gasto, publicación, despliegue ni fusión.

## SHA-256 de los informes Markdown

| Informe | SHA-256 |
|---|---|
| SISTEMA-FASE1.md | `3ff9ee58d2e105822ec79fd83a09ab22ba92bc086c8c7f2b31792a354909c463` |
| SISTEMA-FASE2.md | `35fecb47b4e0b7ad7b762ac687c10f8b538555320e0cda6daf45c359b223ecb1` |
| SISTEMA-FASE2-CLASIFICACION.md | `00edabbac729f8391b73ca72cc8cb452704cc881a85bce7974b51bcaf936d087` |
| SISTEMA-FASE2-FOTOS.md | `bce4566aab6869c8598efa2b5ee3cb6143ba2aabc276114700f5179735afec50` |
| SISTEMA-FASE3.md | `4d85f56f40c661c551342a6f1817f689f474c7209c25e0371480ff8df5d7e0f9` |
