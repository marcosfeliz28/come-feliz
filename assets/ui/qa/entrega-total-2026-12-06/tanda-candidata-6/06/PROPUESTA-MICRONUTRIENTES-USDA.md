# Come Feliz · 06 · Propuesta de micronutrientes USDA

**Estado:** diseño para revisión de Claude, sin código, sin cambio de base ni compilación. Evidencia de `candidata-6`: `6c3dc7218b54c9a8ade13c8283242f2167acce00`, árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`.

## Decisión recomendada

Abrir primero **«Vitaminas y minerales» en la ficha de alimento**, plegada de inicio. Reutilizar seis columnas que ya existen en la base de la app: vitaminas A y C, calcio, hierro, magnesio y potasio. **Cero bytes adicionales de base, cero cambios a registros del usuario.** No enviar la base editorial completa al teléfono. Dejar totales personales nuevos para una segunda fase independiente, con dueño, versiones, exportación y restauración probados.

## Qué hay hoy y cuánto pesa

Medición sobre los **bytes del objeto Git**, no sobre una copia local: lectura SQLite en memoria, conteos, SHA-256 y compresión **DEFLATE nivel 9** sobre cada blob aislado. La cifra DEFLATE no es el tamaño entregado por Play, ni el peso final del APK/AAB.

| Pieza | Bytes crudos medidos | Bytes DEFLATE-9 medidos | Contenido |
|---|---:|---:|---|
| `assets/data/generic-foods.db` | 11.026.432 (10,52 MiB) | 2.541.231 (2,42 MiB) | 13.552 alimentos; 30.927 porciones. Foundation 328, SR Legacy 7.793, FNDDS 5.431. Es el catálogo offline que la app ya referencia. |
| `base-nutricional/nutricion.sqlite`, v2.1 | 72.409.088 (69,05 MiB) | 17.240.877 (16,44 MiB) | 13.552 alimentos; 32.372 porciones; 1.011.841 valores de detalle; 649 alimentos contrastados. Es fuente editorial, no la base que importa la app. |

- SHA-256 catálogo app: `bfa453e006b3180738beddc7be1f75c2bd18926465ab883d6cdd566f6c96a5fd`. SHA-256 editorial: `0f62dfc77370a1fc6a84aa10ccd59bbe1115cb49089f61a6f2e5d44aff49fd8f`.
- **Fase A recomendada:** Δ datos del APK **0 B** si no se cambia el archivo. Δ código/textos i18n **por medir** en compilación futura. Incluir la editorial junto a la actual sumaría por sí sola 72.409.088 B crudos (17.240.877 B en la prueba aislada); sustituir la actual por ella daría +61.382.656 B crudos (+14.699.646 B en esa prueba) y rompería el contrato de lectura actual; **no hacerlo**.
- **Fase B opcional:** si se amplía la lista en una extracción compacta, fijar como *presupuesto de aceptación*, no como tamaño observado: ≤1 MiB de aumento en descarga Android y ≤2 MiB instalados de catálogo nuevo. Para aceptarlo, medir por separado: APK antes/después con misma configuración/ABI, bytes comprimidos y crudos de la entrada ZIP, AAB y estimación de descarga por equipo cuando exista, espacio temporal durante cambio de catálogo y primera búsqueda en el ZTE. Verificar que el APK no contiene `base-nutricional/` ni una segunda copia de la base editorial.
- [Tamaños oficiales, no tamaños de la app](https://fdc.nal.usda.gov/download-datasets/): Foundation oct. 2026 JSON 681K / 9M, CSV 4,1M / 35M; SR Legacy abr. 2018 CSV 6,7M / 54M; FNDDS 2021–2023 JSON 3,7M / 64M. Son archivos fuente comprimidos/descomprimidos publicados por USDA; **la v2.1 auditada documenta Foundation abril 2026, no presume octubre**.

## Cobertura y pantallas

La ficha/diario ya manejan fibra, azúcares totales y sodio cuando existen (`src/app/food.tsx`, migración histórica 6). El catálogo compacto ya contiene vitaminas A y C, calcio, hierro, magnesio y potasio, que su adaptador expone a la lógica de calidad; no es un registro diario de vitaminas. Filas no nulas de los seis en los 13.552 genéricos: A **12.401**, C **12.868**, calcio **13.463**, hierro **13.468**, magnesio **13.176**, potasio **13.271**. No representan cobertura general de recetas, alimentos personalizados ni marcas.

| Área | Fase A | Fase B, solo si se aprueba |
|---|---|---|
| Añadir / Buscar y Ficha `food.tsx` | No agregar salto a inicio. Bloque plegable «Vitaminas y minerales / Vitamins & minerals». Mostrar por porción y, al cambiar de base, por 100 g; mostrar «Sin dato / No data» cuando falte. Fuente, versión y preparación visibles. | Añadir otros nutrientes con valores y unidad normalizados; informar si no hay correspondencia exacta. |
| Hoy / Diario / Chequeo | No cambia ni se guardan valores nuevos. No recalcular el histórico. | Totales por día con cobertura visible (p. ej., «3 de 5 entradas con hierro»); subtotal conocido si la cobertura es parcial. Preferencia avanzada, sin alertas clínicas. |
| Comparar / Progreso | Sin cambios visuales en el primer corte. | Fila opcional ES/EN; misma base para A y B (100 g o la porción confirmada) y dejar claro «No comparable» con dato ausente. Tendencias solo si la cobertura es suficiente. |
| Ajustes / Acerca de | Añadir o mantener atribución y versión del catálogo. | Mostrar versión de los datos, no hacer descargas al arrancar. |
| Macros, Semáforo, Planes, suplementos y PDFs | Sin cambios en metas, algoritmo, pagos, catálogo de suplementos ni recomendaciones. | Fuera de este frente; valorar por separado si se pide. |

Ejemplo sintético de control: un alimento con 2,0 mg de hierro por 100 g debe mostrar 2,8 mg para 140 g; otro con hierro ausente muestra «Sin dato», nunca 0. Un 0 numérico no debe interpretarse sin revisar su representación en la fuente; Foundation permite un 0 acompañado de LOQ. No mapear por nombre solo ni sustituir la receta dominicana por una aproximación que parezca el mismo plato.

## Migración reversible y reglas de datos

1. **Fase A.** Reutilizar `genericFoods.ts` y columnas de la versión actual `GENERIC_DB_VERSION=5`; conservar ID canónico, código de fuente, unidades, porciones y favoritos. Encender la vista primero en QA. Sin modificar el SQLite del usuario ni su historial/backup; desactivar la vista debe devolver exactamente el flujo anterior.
2. **Ampliación futura de catálogo.** Fijar versión del paquete USDA, fecha, tipos y SHA de cada insumo. Extraer solo filas con correspondencia exacta por `fdcId`, estado crudo/cocido, porción comestible y, donde importa, método/variedad; conservar `US...` como ID del producto. Excluir referencias externas no revalidadas, suplementos y Branded/OFF del nuevo extracto. No asumir que las comparaciones con CoFID/AFCD/TACO son CC0. Diferenciar dato medido/calculado, no informado y menor que límite cuantificable; si no hay LOQ fiable, no inventarlo. No mezclar RAE con IU, DFE con ácido fólico, mg con µg, sodio con sal ni azúcares totales con añadidos. USDA solicita crédito aunque el dataset sea CC0. [Licencia/atribución USDA](https://fdc.nal.usda.gov/api-guide/#licensing), [LOQ y fuentes](https://fdc.nal.usda.gov/Foundation_Foods_Documentation/).
3. **Si se cambia el asset.** Generar/mensurar offline; versión nueva y checksum. Validar esquema, índices y conteo antes de usar; importar de forma perezosa; no borrar copia anterior hasta que la nueva abra y pase verificación. Con disco lleno, datos inválidos o interrupción: conservar catálogo anterior/macros y mostrar mensaje ES/EN. Revisar el camino actual de eliminación de versiones al implementar; no adoptar históricos.
4. **Si se aprueban totales diarios.** Migración local aditiva, secundaria a `entries`/alimentos de comidas guardadas, con valores nullable, unidad, edición del catálogo e ID/origen como fotografía nutricional del momento de registrar. Incluir exportación, importación respaldada, restauración antigua y separación de perfiles. No inferir nuevos aportes para entradas anteriores ni cambiar macros. Sin API nueva ni enviar comidas a USDA.
5. **Azúcar añadida: fuera del MVP.** En la v2.1 medida, `azucares_anadidos_g` tiene **0 filas no nulas de 13.552**. Un indicador cualitativo del semáforo no equivale a gramos. Vitamina D, B12, zinc, folato y otras columnas del origen son candidatas posteriores, no cobertura certificada ni metas dietéticas.

## Riesgos y aprobación

- **Dato incorrecto:** fuentes, preparación y unidades distintas. Bloquear mapeos ambiguos; probar crudo/cocido, salado/sin sal, decimal de porción, nulo, cero y LOQ. NaN/infinito/negativos no salen a pantalla; platos locales y sin equivalencia pueden decir «Sin dato».
- **Confianza y lenguaje:** no diagnosticar deficiencias, no recomendar suplementos, no alarmar ni personalizar valores clínicos. Fichas educativas con procedencia y cobertura obligatorias. Revisión nutricional de una muestra dominicana/latina antes de publicar.
- **Peso/rendimiento:** dos copias o parser al inicio crearían lentitud en teléfonos de pocos recursos. Presupuesto, medición emparejada en ZTE y prueba sin conexión/reinicio. Probar letra grande, orden de lectura, TalkBack y ES/EN. En Fase B, probar cambio de perfil y restauración sin contaminación ni pérdida.
- **Criterio de salida Fase A:** Claude aprueba alcance y copia; seis nutrientes exactos auditados; navegación y macros idénticos; ausencia no es cero; APK sin base editorial ni duplicados; Android físico y AAB de tienda no se dan por comprobados.

**Referencias internas:** `base-nutricional/LEEME.md`, `scripts/build-generic-foods.js`, `src/lib/genericFoods.ts`, `src/lib/foodQuality.ts`, `src/db/schema.ts`, `src/app/food.tsx`, `docs/HOJA_DE_RUTA.md`. La antigua cifra de 6,6 MB/≈1,4 MB en `docs/AUDITORIA.md` no corresponde al blob actual y no debe usarse para estimar esta candidata.