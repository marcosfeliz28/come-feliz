# DeepSeek 440 · Auditoría del corte disponible (138/220)

**Dictamen:** preservar y usar como inventario de evidencias faltantes. **No presenta defectos confirmados ni autoriza publicación.** Base candidata-18 (`65185ba7`), contrastada con paquetes congelados `e0ee3c10`. No se ejecutó la app, tests, pruebas ofensivas, cobros ni restauración. La fase DeepSeek quedó suspendida con 82 IDs sin respuesta archivada.

## Verificación de las 138 filas

| Original | Únicos | Observación |
|---|---:|---|
| [D1](DEEPSEEK-D1.md) | 40 | 001–010, 021–030, 161–170, 181–190 |
| [D2](DEEPSEEK-D2.md) | 40 | 031–050, 091–110; conserva la etiqueta histórica del archivo 031–040 sin duplicarlo |
| [D3](DEEPSEEK-D3.md) | 23 | 131–150, CF-15/16/18 |
| [D4 parcial](DEEPSEEK-D4-PARCIAL.md) | 35 | 011–020, 051–060, 081–090, CF-01–05 |

138 IDs distintos, 83 NO VERIFICABLE y 55 PARCIAL. 34 P1, 62 P2, 37 P3, cinco etiquetas no normalizadas y ningún P0 literal. Estado en columna 3 o 4 según tramo y punto y coma dentro de la prosa: usar [cotejo separado por ID](COTEJO-PARCIAL-GEMINI-DEEPSEEK.md), no fusionar como CSV uniforme. Allí coinciden 73 etiquetas de 138; 37 son ambos NO VERIFICABLE. Esas coincidencias no constituyen pruebas aprobadas ni hallazgos independientes.

## Disposición de los 34 P1

| IDs | Decisión después de cotejar fuentes |
|---|---|
| 021–023, 026–027, 029, 042 | No declarar ausencias a partir del extracto. Hay código de sesiones firmado con caducidad y límites (`server/src/lib/session.ts:17–34,53–62`), consultas parametrizadas y filtro de propietario en ejemplos (`server/src/lib/accounts.ts:40–53,81–86,138–139`) y validación de análisis (`server/src/lib/validation.ts:4–8,45+`). Esto no certifica todos los roles, rutas o políticas efectivas; conservar como cobertura por verificar. |
| 024, 028, 181, 183, 187–188 | Consolidar como comprobaciones de entrega, no fallas: aislamiento de destinos, permisos, dependencias resueltas, rollback y binario firmado. El [índice congelado](https://github.com/marcosfeliz28/come-feliz/blob/e0ee3c1035cff54692c3eb20bea306513313f1be/docs/paquete-codigo/INDICE.md) excluye lockfiles, datos grandes y el contenido entero de suites; que no aparezcan no demuestra que no existan. |
| 036–037, 186 | Conservar recuperación como control pendiente y reagrupar en L1-10. `src/lib/restoreFlow.ts:20–29,31–44` documenta recuperación local y avisos, no restauración de D1. Validar plan y ventana de D1 por separado y ensayar con datos sintéticos en una base aislada. |
| 106, 161–162 | Sin una comparación con textos publicados, flujos reales, datos que llegan al proveedor y retención, no se puede certificar privacidad ni minimización. No convertir controles parciales en afirmaciones de exposición. |
| 164 | Corregir la premisa: `src/lib/deleteAllData.ts:22–37,62–74` distingue borrado local, solicitud remota sin cuenta y ruta separada para cuenta vinculada. Aún debe comprobarse su ejecución y coherencia de texto. |
| 166 | Corregir: hay control por año de nacimiento (`src/lib/validate.ts:43–52`, `src/components/ProfileForm.tsx:73–81`); no comprueba el cumpleaños exacto en el año límite ni la identidad. |
| 168–169, 149 | Reagrupar en L1-11 y revisar declaraciones contra artefactos firmados. DM-08 A mantiene ATT; no reabrir esa decisión. |
| 133 | Investigación comercial, no error técnico; no reabrir precios aprobados por falta de datos y no inferir intención de compra. |
| 141–142, 144–146, CF-18 | Hay lógica de compras/restauración y conciliación, no solo botones (`src/lib/purchases.ts:118–126,219–244`, `src/lib/access.ts:43–70`, `server/src/lib/planStore.ts:68–98`, `server/src/routes/webhooks.ts:56–85`). No certificar idempotencia, devoluciones, restauración ni cancelación solo por código; exigir entorno de pruebas y recibos autorizados antes de abrir cobro. |
| CF-01, CF-02, CF-04 | `src/app/food.tsx:35,155,588–601` aplica escala y muestra fuente/preparación. Comprobar valores del catálogo y casos crudo/cocido con evidencia representativa; la revisión estática no prueba exactitud nutricional ni equivalencia entre preparaciones. |

Alcance: control mecánico de 138 filas y disposición agrupada de las 34 P1; contraste estático focalizado, no certificación individual de toda cita. Esta revisión no modifica las respuestas originales. Faltan CF-06–08 y D5–D7. Gemini se entrega por separado en [21 originales y segunda revisión](SEGUIMIENTO-CLAUDE.md).
