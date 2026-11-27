# Suplementos · cotejo de código, datos y procedencia de integración

27 nov 2026 · `editorial_supplements` · **código fijado a `9cc02a2ad0ab477c29135f91bab68a40567f523d`**. Integración inicial: `91b03f08944c2c5a5d3bc6910ae254551b37bc74`. Históricos: `191584d` y `6a00241`.

**Dictamen: REVISAR fidelidad editorial, medio y rotulación; PASS de datos y ramas en el alcance comprobado.** No modifiqué `src`, imágenes, originales ni documentos compartidos. No generé capturas ni emití otro PASS visual. La comparación de los 29 pares corresponde a root y los revisores A/B. Este informe aporta causas de código y procedencia a ese cotejo; no revoca la aprobación visual de los 62 PNG exactos.

Leí completos el skill editorial, AGENTS de assets, memoria y maestro; los hashes se conservan en [el registro JSON](fuentes-suplementos.json). La [aprobación de los 62](../../revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27/APROBACION.md) se reconoce en su alcance real. Solo se audita Suplementos: 01–20, 37–42, 52, 54 y 62.

## Hallazgos concretos

| ID | Hallazgo y ubicación en `9cc02a2` | Consecuencia y corrección propuesta |
|---|---|---|
| S01 | `src/components/supplementsEditorial.tsx:200` imprime el aviso entero, sin agrupación localizada. `src/i18n/es.ts:1711` y `en.ts:1713` tienen espacios normales. El diseño aprobado usa `anexo.js:31–32` y `anexo.css:21` para mantener «tu médico» / «your doctor» juntos a tamaño nominal, con reflujo al 200 %. | Root observó «médico.» aislado en 01 claro 390; este auditor confirma la causa de código, sin atribuirse aquella apertura. Portar el grupo nominal y el reflujo ampliado, sin reducir letra. `keepQuantities` se aplica solo al texto de dosis, no resuelve el aviso. |
| S02 | `src/app/supplement.tsx:84,124–129` muestra cualquier imagen registrada en `SUPPLEMENT_PHOTOS`; `src/components/supplementImages.ts:122` todavía registra Whey. | La rama vuelve a mostrar la ilustración descartada en las fichas aprobadas 05–08, que usan «Sin fotografía individual.». Respetar la decisión de medio para esa ficha, conservando el original. Los 81 ID registrados en el mapa de imágenes no reciben aprobación automática por integrar una plantilla. |
| S03 | Índice `src/app/supplements.tsx:132` y título de detalle `src/app/supplement.tsx:112` muestran `s.name` directamente. `batch-08.json:2977` conserva el nombre ZMA. | El diseño aplica `displayName` (`sesion-2-v2/modules/supplements.js:38`) y muestra «Zinc, magnesio y vitamina B6» / EN, manteniendo ID y alias. Portar esa rotulación visible también al nombre accesible; no alterar catálogo o cantidades. Afecta a la cobertura de 512, aunque no necesariamente al tramo inicial de los 29 PNG. |
| S04 | Los 18 WebP nativos de categorías tienen las dimensiones correctas, pero hashes y píxeles distintos de los WebP de diseño. | Son recomprimidos, no copias exactas. RMS por canal 1,61–2,52 sobre 255. No concluyo pérdida perceptible de detalle a partir de ese cálculo: corresponde al cotejo visual. Documentar la transformación y cotejar contra originales; reutilizar los recursos exactos si no se necesita recodificación. |
| S05 | Se pide `fontStyle:'italic'` en `src/app/supplement.tsx:41,117`; el archivo IBM Plex Sans Italic existe, pero `src/theme/loadFonts.web.ts:8–18` solo registra la cara normal y `app.config.ts:124–138` no incluye la cara cursiva en iOS/Android. | El diseño V2 sí registra una cursiva real (`editorial.css:3`). Registrar el recurso existente y comprobar los binomios. No se midió qué síntesis o fallback realiza cada plataforma; no se presume equivalencia con la cursiva aprobada. |

La agrupación de cantidades tampoco es una réplica completa de la composición nominal del diseño: `keepQuantities` une números/unidades y ciertos prefijos, mientras el HTML agrupa, por ejemplo, «de 19 a 70 años». Se preserva el dato, pero el salto óptico de esas frases necesita cotejo a iguales ancho y escala, permitiendo reflujo ampliado.

## Tamaño de letra: no hay prueba de 14 px

`src/theme/index.ts:247–258` fija cuerpo 16 y escalas normal 1, grande 1,15 y extra grande 1,3. `sz(n)` en `supplementsEditorial.tsx:23` calcula `round(n * font.body /16)`; `applyTextSize` redondea antes el cuerpo (`theme/index.ts:303–305`).

| Texto | Valor de estilo nominal | Ajustes grande / extra grande |
|---|---:|---:|
| Cuerpo y precauciones (`BodyText`, líneas 103–105; lista 143) | 16, interlínea 23 | 18 / 21 |
| Cantidad (`supplement.tsx:158`, mismo BodyText) | 16, peso 600 | 18 / 21 |
| Nota y fuente (`Meta`, líneas 97–99; enlace 160) | 16 | 18 / 21 |
| Botón secundario (`SuppButton`, línea 177) | 17 | 19 / 22 |

`components/typography.tsx:11–12` añade familia tipográfica y respeta el estilo recibido; no impone 14. El código no contiene una reducción de cuerpo/dosis/cautelas a 14. Esto acredita los valores declarados, **no una medición de CSS o de texto efectivo en la captura**. La escala del sistema y los parámetros del fixture nativo no constan en un registro de captura encontrado.

Los PNG guardados miden 390×844 / 320×700; los aprobados 780×1688 / 640×1400. Esa razón de 2 corresponde a resoluciones diferentes y no demuestra letra de 14 frente a 16. La comparación debe normalizar el ancho visible antes de juzgar tamaño. No se generó una captura para resolver esta cuestión.

## Datos y plantilla para 512

Se verificaron 13 lotes byte a byte contra `191584d`, `6a00241` y `9cc02a2`: **los 512 objetos no cambiaron**. Se ejecutó el parser real del snapshot y las funciones puras, retirando únicamente tipos TypeScript con Node 24; no se montó React Native ni se probó UI.

| Patrón | Entradas | Tratamiento por código |
|---|---:|---|
| `reference` | 248 | Título de referencia, rótulo oficial y texto del objeto. |
| `studied` | 66 | Cantidades estudiadas, sin repetir el badge; texto y fuente propios. |
| `label` | 52 | Cantidad de esa etiqueta; nota de fabricante y vínculo al producto. |
| `none` | 131 | Conserva bloque y mensaje de fuente sin cantidad; no se transforma en cero. |
| `dose` ausente | 15 | Omite sección de cantidad; no inventa tarjeta ni ancla. |

Se comprobaron 994 textos ES/EN de cantidad: `keepQuantities` solo sustituye espacios por no separables; al normalizarlos, el texto coincide exactamente con el catálogo. Todos los `dose.source` pertenecen a sus fuentes. Nueve conteos suman 512: Proteínas 24, Aminoácidos 47, Vitaminas 38, Minerales 54, Ácidos grasos 22, Rendimiento 30, Plantas 191, Probióticos 7 y Otros 99.

Los siete casos de diseño conservan IDs, tipos, evidencia y precauciones en el catálogo. D3 aparece bajo «Términos de búsqueda», sin equipararlo con toda Vitamina D. La diferencia ya documentada entre la cautela resumida de Whey y su fuente no se corrige silenciosamente ni se presenta como validación clínica.

## Fuentes, aviso y rutas

- `supplement.tsx:88–96,160–165,183–190` usa la URL exacta, localiza el nombre de fabricante y distingue PDF. `supplementDisplay.ts:46–52` prioriza `kind: fabricante` antes del dominio; PMC/PubMed se rotulan publicaciones indexadas. Una etiqueta alojada en NIH no se convierte en documento oficial ni aval.
- `SuppNotice`, líneas 186–209, mantiene el aviso completo desplegable y consulta médica; `reviewNotice` está respaldado por la confirmación de Marcos de un nutricionista distinto de él. El texto actual cambia el rol a coach de fitness y transformación y sigue sin presentarlo como médico/nutricionista. El flag `reviewed:false` no niega ese proceso externo.
- `src/app/(tabs)/progress.tsx:306` abre `/supplements`; el índice (`supplements.tsx:33`) abre `/supplement?id=ID`. El registro de rutas oculta cabeceras duplicadas (`_layout.tsx:147–148`).
- El detalle (`supplement.tsx:59,194`) vuelve con historial cuando existe y reemplaza por catálogo si no existe. Es una salida explícita. El botón «Explorar suplementos» usa ese mismo historial: conviene probar también una entrada profunda cuya pantalla anterior no sea catálogo.
- Consulta y categoría están en estado React del catálogo, no en el enlace al detalle. La retención al volver depende del ciclo real del stack; este informe no probó remonte, scroll, foco, teclado ni gesto nativo. El enlace externo llama `openPage`, que abre navegador integrado y avisa si falla; no se activó ninguna fuente en este pase.

El test de pantalla leído en `src/__tests__/screens/supplement.test.tsx` recorre las primeras 40 entradas, no 512. Las 1181 pruebas reportadas en la sala son resultado de Claude; este auditor no las ejecutó ni les atribuye cobertura clínica o de todas las fichas renderizadas.

## Procedencia de los 29 PNG guardados

Los 29 archivos seleccionados fueron añadidos en `91b03f0`; sus blobs siguen idénticos en `9cc02a2`. No existe en esta evidencia una recaptura fresca de esos 29 sobre 9cc. El código de catálogo, detalle y componentes conserva los blobs de 91b; las traducciones del aviso cambiaron después en `b5b0c84ae301855af2fef8e89092e7694e929dc5`. Por tanto, el archivo disponible en el árbol 9cc no acredita por sí solo cómo se ve ese copy actualizado.

El JSON registra por cada par el aprobado exacto/SHA/especificación y el archivo nativo/SHA/dimensiones/último commit. En 54 y 62, la referencia aprobada es inicio sin `scrollSelector`; la captura nativa identificable se llama `amount`. El nombre no demuestra el tramo real: A/B deben confirmar su correspondencia antes de decidir. Fitoceramidas 19 sí declara explícitamente `#evidence`, aunque su nombre histórico diga `amount`.

La comprobación de hashes no es apertura visual. Las 18 imágenes de categoría se compararon también como arrays de píxeles en memoria, sin exportarlas ni emitir un juicio óptico. No se revisaron disponibilidad actual o contenido clínico de las 895 referencias contenidas en los arrays `sources` en este pase. Ese conteo incluye repeticiones y no significa 895 documentos únicos. La fidelidad de URL, procedencia y datos es distinta de esos alcances.

**Cierre:** datos y ramas conservados; cuatro aspectos de fidelidad a corregir/cotejar (grupo del aviso, Whey, rotulación ZMA y cursiva real), más la recodificación de recursos declarada. Quedan a cargo del cotejo de integración los 29 pares visuales y la prueba efectiva de navegación/accesibilidad. Aprobación del diseño, integración de código, captura web y dispositivo siguen siendo registros distintos.

## Rectificación documental del conteo

El informe inicial decía 80 recursos: era incorrecto. El mapa `SUPPLEMENT_PHOTOS` contiene **81 ID registrados**. Asimismo, 895 es el conteo de **referencias en los arrays `sources`, incluidas repeticiones**, no un recuento de documentos únicos. Se corrige la redacción sin atribuir una nueva inspección o un nuevo PASS a imágenes o fuentes externas.

Las versiones previas se preservaron byte a byte en [el historial](historial/correccion-conteo-recursos/), con `SHA256SUMS`:

- `fuentes-suplementos.md`: `38b3c3c4eea936d9e6384e3ae5afc9134a9e593520d22bd77d771f948d0285f5`.
- `fuentes-suplementos.json`: `054b755bf08f54b2e67b6058c5e794a4736d6762d5f3aab1116d9c1dfd896c3c`.

Esta edición afecta solo a estos dos informes de fuente. No se alteraron datos del catálogo, código, PDF de comparación, matriz, capturas o dictámenes A/B. No se realizaron nuevas pruebas ni exportaciones.
