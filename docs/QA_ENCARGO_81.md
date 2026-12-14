# QA encargo 81 (candidata 43, ZTE) — Claude PC, 13-dic-2026

Candidata 43 = commit `ebe4b91c` (bundle SHA-256 `65dd2650…a5a72`). Teléfono: ZTE Z2473 (`LZ0A56CODE3003563`), app QA `com.marcosfeliz.comefeliz.qa`. Sin créditos, sin despliegues, sin borrar datos, la app normal no se tocó. OUKITEL no se usó.
Evidencia: `assets/ui/qa/qa-encargo-81/` (SHA en `SHA256SUMS.txt`). El APK no se subió.

## Resumen

| Punto | Resultado |
|---|---|
| 1a «Mi plan» desde Plan, Coach y Entrenar | **PASA en Plan y en Coach. FALLA en Entrenar: la fila no existe en este perfil** (causa en el código, abajo) |
| 1b 4 aperturas en frío de Suplementos | Pantalla visible en **≤ 0,8 s** (medido); pero `cmp` = **8,3–8,5 s** sigue ahí, ahora tras mostrar la pantalla |
| 1c Orden de la lista ES y EN | **PASA** (alfabético; una captura de cada una) |
| 2 Navegación de «Explorar suplementos» | **3 Atrás** hasta Coach; **sí queda una lista duplicada** en la pila |
| 3 «Diferencia» (QA 75) en OUKITEL | **NO PROBADO** (no hay dos sesiones de prueba sin tocar datos reales; no se intentó) |
| 4 Cotización de las 9 fotos | Hecha sin gastar: **18 cr por un intento de las 9** (tabla abajo). Marcos dijo que toda imagen la hace ChatGPT: no se genera nada aquí |
| 5 Restaurar C39 | Hecho (instalada encima, `lastUpdateTime` 21:19:36; letra 1,0, TalkBack apagado, modo claro) |

## Aviso sobre la compilación (importante)

La primera compilación Gradle de la c43 (`qa-c43.apk`, SHA `13b93553…`) salió **sin** la demostración de «Mi plan»: el bundle no trae `qa-compras-plan-demo` (la c39 compras sí). Causa probable: caché de Metro del build anterior de la c42 (perfil `qa`) con las banderas ya inlineadas en `false`. `npx expo export --clear` con las mismas variables sí incluye el módulo. Rehice solo el paquete de JS (Gradle 3,8 min, borrando `createBundleReleaseJsAndAssets`): `qa-c43b.apk` SHA-256 `6aa9601f242f9f4e52d2770cbe6f787648d020bec51a87cc178f263fbf982443`, trae `qa-compras-plan-demo` y `qa-supl-tiempos` (1 y 1). Todas las pruebas de «Mi plan» y las 4 aperturas válidas son de **qa-c43b**. Se guardaron también las 4 mediciones de la primera build (`qa81_runs_buildA_cacheViejo.json`): son iguales dentro del ruido. Quien compile en esta PC debe limpiar la caché de Metro o comprobar el marcador antes de entregar (ver la nota ya existente sobre variables vacías en Windows).

## 1a «Mi plan» por la interfaz (sin enlace profundo)

| Entrada | Resultado | Evidencia |
|---|---|---|
| Pestaña Planes → fila «Mi plan» (al bajar) | PASA: abre «Mi plan» con la demo; Atrás vuelve | `zte/miplan_Plan_pantalla.png`, `miplan81.json` |
| Pestaña Coach → botón «Mi plan» | PASA igual | `zte/miplan_Coach_pantalla.png` |
| Inicio → Entrenar (pestaña Entrenar) | **FALLA: no hay entrada «Mi plan» / «Rutinas de Marcos»** | `miplan81.json` (clave `Entrenar`) |

Causa en `src/app/(tabs)/training.tsx`: la fila (línea ~126) se pinta solo si `showCoach = FEATURES.chat || canSellAnyLine()` (línea 53). En `qa-compras` no hay chat y ninguna línea se vende («Compra no disponible»), así que la fila no existe, aunque el `onPress` (línea 129) ya contempla `FEATURES.qaDemoPlan`. Es una incoherencia de esa condición; el arreglo lo decide Claude (añadir `|| FEATURES.qaDemoPlan` a `showCoach` si se quiere probar desde Entrenar).

## 1b Cuatro aperturas en frío de Suplementos (c43b, ZTE, desde Coach)

Cada corrida: parar app, abrir, Coach, bajar dos veces, tocar «Suplementos»; capturas de pantalla cada ~0,47 s desde el toque.

| # | Primer cambio | Pantalla estable | Línea del medidor (completa) |
|---|---|---|---|
| 1 | 0,25 s | 0,76 s | `qa t0=537525933 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=22 @cat=118 @lr=119 @lp=418 cat=24 req=24 read=1 idx=13 cmp=8406 list=20 feat=0 cnt=0 b[4,2,2,3,2,2,1,2,1,2,2,1,1] top5=cmp:8406,req:24,list:20,idx:13,b01:4` |
| 2 | 0,27 s | 0,78 s | `qa t0=537566702 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=18 @cat=106 @lr=108 @lp=409 cat=26 req=25 read=1 idx=14 cmp=8346 list=16 feat=0 cnt=0 b[4,2,2,1,2,3,1,2,1,2,2,2,1] top5=cmp:8346,req:25,list:16,idx:14,b01:4` |
| 3 | 0,27 s | 0,78 s | `qa t0=537607809 imp[core=0 i18n=0 ui=1 data=0] nav0=2 @spin=19 @cat=117 @lr=118 @lp=523 cat=26 req=25 read=1 idx=27 cmp=8417 list=16 feat=0 cnt=0 b[4,2,2,1,3,2,1,2,1,2,2,2,1] top5=cmp:8417,idx:27,req:25,list:16,b01:4` |
| 4 | 0,25 s | 0,76 s | `qa t0=537648967 imp[core=0 i18n=0 ui=1 data=0] nav0=1 @spin=12 @cat=109 @lr=112 @lp=518 cat=22 req=21 read=1 idx=15 cmp=8520 list=14 feat=0 cnt=0 b[3,2,2,2,2,2,1,2,1,2,2,1,1] top5=cmp:8520,req:21,idx:15,list:14,b01:4` |

Cómo leerlo (medido, no supuesto):
- **Tiempo de pantalla**: la pantalla de Suplementos (cabecera, «Mis suplementos», «Lo más usado») está pintada a los **0,76–0,78 s** del toque (resolución ±0,5 s por la cadencia de capturas). Con la c42 solo se sabía «≤ 2,9 s». Se ve en `zte/zte_run*_stable.png`.
- **`list`** ahora marca 14–20 ms (c38 8,6–9,1 s; c42 140–160 ms), **pero aparecen `idx` (12–27 ms) y `cmp` = 8.346–8.520 ms**, justo la cifra de antes. El medidor muestra que ese trabajo no se fue: se movió a una fase `cmp` que termina unos 9 s después del toque. En la corrida de sondeo (`probe_*`) la pantalla respondió al deslizar a los 0,66 s del gesto (no se ve bloqueada); en la captura de 11 s ya aparece `idx=15 cmp=8088` en el medidor.
- Lo que **no** sé: qué se retrasa para el usuario durante esos ~8 s (¿el índice A–Z completo?). No lo medí con una acción que dependa de él (p. ej. buscar). NO PROBADO. Para Claude: la hipótesis de la nota LEEME («Si list sigue sobre ~3 s…») no se cumple; el costo está en `cmp`.
- `nav0` 1–2, `@spin` 12–22 ms, `read=1`.

## 1c Orden de la lista (capturas del inicio)

- Español (`zte/orden_es_inicio.png`): Ácido alfa lipoico, Ácido fólico, Ácido pantoténico, Ácido R-lipoico, Arándano rojo, Ascorbato de calcio, Ascorbato de sodio, Avena, Bacillus coagulans: alfabético sin acentos. **PASA.**
- Inglés (`zte/orden_en_inicio.png`): 5-HTP, Alpha-lipoic acid, Anhydrous caffeine, Bacillus coagulans, Beta-alanine, Bifidobacterium…: alfabético con el número primero. **PASA.**
- El idioma se cambió en Ajustes > Idioma (English) y se restauró a **Español** al terminar (verificado). El índice dice «508 suplementos» (la nota habla de 512 fichas; no investigué la diferencia de 4).

## 2 Navegación de «Explorar suplementos» (Atrás del sistema, c43b)

Ruta: Coach → Suplementos (lista) → ficha de whey → «Explorar suplementos».

| Atrás nº | Pantalla |
|---|---|
| 1 | vuelve a la **ficha** de whey |
| 2 | **lista** de Suplementos |
| 3 | **Coach** |
| 4 | Inicio |
| 5 | sale de la app |

Conclusión: **hacen falta 3 Atrás** desde que se pulsa «Explorar» hasta Coach; quedaba una lista duplicada encima de la ficha. Si «Explorar» reemplazara o volviera a la lista existente, serían 2. (No quedó guardada la pantalla justo después de pulsar «Explorar»; la pila se deduce de los Atrás; `nav81.json`.)

## 4 Cotización de las 9 fotos retenidas (SIN GASTAR; solo `estimate_image_cost`)

Modelo que elige `auto`: `gpt_image_2_6`, 3:4, sin imágenes de referencia: **1 crédito por imagen**. Cada foto es un par (fase inicial y final) = 2 imágenes. Un hombre fijo y fondo claro dependen del texto o de una referencia; con una imagen de referencia subida el precio podría cambiar (no cotizado, no subí nada).

| Foto (id) | Imágenes | Créditos por un intento | Con 2 intentos |
|---|---|---|---|
| 49, 81, 51, 2, 9, 138, 82, 165, 180 (cada una) | 2 | 2 | 4 |
| **Total 9 fotos** | 18 | **18** | **36** |

Saldo leído hoy (solo lectura): **45,32 cr** (el 80,32 de la cuenta anterior ya no es el actual: el libro muestra cobros de 5 cr de Seedance 2.0 Mini, no hechos por mí; yo gasté 0). Decisión de Marcos: **toda imagen la hace ChatGPT**, así que esta cotización queda solo como referencia.

## Estado del teléfono al terminar

C39 compras restaurada (`install -r`), idioma Español, apariencia Claro, letra del sistema 1,0, TalkBack apagado, modo noche del sistema «no». Datos de la app: no se tocaron; los conteos de series y comidas antes/después **NO** se tomaron (NO PROBADO; las pruebas no escriben datos).

## Qué falta y quién

- Claude: decidir `showCoach` en Entrenar; investigar por qué `cmp` sigue en ~8,4 s (no es la comparación por código sola); decidir la pila de «Explorar».
- Punto 3: NO PROBADO; necesita dos sesiones de prueba o la decisión de Marcos.
