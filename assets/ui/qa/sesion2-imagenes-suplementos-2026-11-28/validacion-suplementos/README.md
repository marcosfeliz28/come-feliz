# Regresión de Suplementos en e283

Resultado: **PASS limitado del driver de 1024 casos y de 7 suites nativas, 90 pruebas** en Jest/ReactTestRenderer. Fuente fija `e2832b5d855a60692af14e2f948c78b3bc53d36d`, copia aislada `/workspace/come-feliz-qa-e2832b5`. No se modificó `src`, app, datos, imágenes ni tests originales; no se instalaron dependencias.

## Por qué se repitió y cómo se preservó la historia

`SupplementScreen`, la plantilla editorial y sus helpers cambiaron desde 9cc. El driver histórico exigía el nombre completo y la evidencia genérica en todos los casos. Se copió su fuente fuera de `src`, conservando [original 9cc](driver-9cc-original.es-en.qa.test.tsx.txt). El primer run solo adaptó el nombre genérico aprobado de ZMA: **1020 PASS y 4 FAIL**, por Espirulina/Valeriana en ES/EN. Se conservan sus bytes, resultados y log en [historial](historial/primer-run-zma-only/driver-1024-jest.json); no se califican como errores nativos.

Por autorización de root, el segundo y único run adaptado añadió una tabla de literales aprobados para esas dos fichas: cabecera, subtítulo, nivel/título de evidencia y botón de aviso completo. No obtiene expectativas de las funciones de presentación que está comprobando. La tabla y los SHA están en [adaptacion-excepciones.json](adaptacion-excepciones.json). Las referencias son las piezas aprobadas 39–42,54,62 y su contrato/módulo V2; no se produjo una captura nueva para e283.

El [driver final](driver-supplement-512-e283.es-en.qa.test.tsx.txt) obtuvo **1024/1024 PASS**:512 ID únicos por dos idiomas. Conserva comprobaciones del nombre, evidencia, nota de evidencia, precauciones completas, consulta visible y expansión del aviso íntegro de la app. Conserva tipo y texto literal del campo `dose`, nota de no recomendación individual y consulta al médico; cuando falta `dose`, verifica que no se añada sección de cantidad. La pantalla real, catálogo, helpers, traducciones y aviso no están simulados; sí se simulan navegación/parámetros, área segura e iconos con el preset de pruebas.

## Cobertura exacta

| Patrón del catálogo | Entradas | Casos ES+EN |
|---|---:|---:|
| `reference` |248|496|
| `studied` |66|132|
| `label` |52|104|
| `none` |131|262|
| Campo `dose` ausente |15|30|

Los **994 textos de `dose`** incluyen 262 textos `none` que expresan ausencia de cantidad; no son 994 posologías numéricas. Los 366 objetos con cantidades (`reference`/`studied`/`label`) producen 732 comprobaciones bilingües. Hay 1573 elementos de precaución por idioma, 3146 comprobaciones literales. No se revisó clínicamente su contenido.

Los párrafos se contrastan contra el catálogo vigente. Las diferencias de párrafos entre las dos fichas V2 y los diseños aprobados siguen **REVISAR contenido** en el cotejo editorial; pasar este driver no las declara resueltas ni restaura automáticamente texto.

## Suites nativas relevantes, una ejecución

| Fuente original | Pruebas | Resultado |
|---|---:|---|
| `src/lib/__tests__/supplements.test.ts` | 49 | PASS |
| `src/__tests__/screens/supplement.test.tsx` | 13 | PASS |
| `src/lib/__tests__/supplementDisplay.test.ts` | 13 | PASS |
| `src/__tests__/screens/supplements.test.tsx` | 3 | PASS |
| `src/lib/__tests__/supplementCatalog.test.ts` | 7 | PASS |
| `src/theme/__tests__/italicFont.test.ts` | 3 | PASS |
| `src/lib/__tests__/sourceDisplayName.test.ts` | 2 | PASS |

Resultados completos: [driver JSON](driver-1024-jest.json), [driver log](driver-1024-jest.log), [nativas JSON](nativas-jest.json), [nativas log](nativas-jest.log).

## Integridad y preparación

Se verificaron después del run los 820 archivos originales de la preparación de Forms y 181 assets requeridos faltantes en aquella selección (180 WebP de Suplementos y la fuente Italic), recuperados byte por byte desde Git fijo. **1001 archivos íntegros,0 cambios**. No se usó ni se atribuye la antigua lista de 571. Las faltas en una copia selectiva no se registran como defectos de app. [Preparación](preparacion.json) e [integridad final](integridad-final.json) incluyen rutas y hashes; los 13 lotes de 512 fichas y package/lock permanecen iguales.

Types y lint sin caché ya fueron ejecutados y pasaron por Forms en esta misma copia fuente; se reutiliza esa evidencia sin repetirlos: [tipos](../validacion-formulario/tipos.log), [lint](../validacion-formulario/lint-sin-cache.log). Los archivos fuente siguen idénticos a aquellos comprobados.

## Límites

Es una prueba automatizada de contenido y contratos en Jest, no una ejecución en teléfono, iOS/Android instalado ni una aprobación óptica. No mide reflujo, cortes, contraste o fidelidad tipográfica; normaliza espacios no separables para comparar literales. No genera imágenes ni valida los 80 recursos, la impresión o la ciencia. Tampoco confirma URLs externas, procedencia de fabricantes, dosis apropiadas para una persona o revisión clínica. Véase el alcance estructurado en [resultado.json](resultado.json).
