# Auditoría de la auditoría de Dot (100 puntos y 100 tipos)

**Fecha:** 2026-12-10. **Revisado:** `ANALISIS-100-PUNTOS.md` (5c2d3399 a 08a4ad64, con los anexos de pruebas extremas y reprueba del ZTE) y `ANALISIS-100-TIPOS.md` (a9e15264), de la rama `chatgpt/entrega-total`.
**Contrastado con:** código de la candidata 22 (`d20f741e`, solo lectura), informes de la PC (`claude/pc-android-qa-20`, 907cef37, `QA_ENCARGO_58.md`) y la Sala.
**Método:** se verificaron los 16 PROBLEMA de los 100 puntos, las 8 afirmaciones del anexo de dispositivos y una muestra de ~20 de los 44 PROBLEMA de los 100 tipos (los que tienen código citable). No se ejecutó ninguna prueba; lo que exige ejecutar queda como CONTROL PENDIENTE.

## 1. Resumen

| Bloque revisado | Total | CONFIRMADO | YA ARREGLADO | FALSO | CONTROL PENDIENTE | NO VERIFICABLE |
|---|---:|---:|---:|---:|---:|---:|
| 100 puntos: los 16 PROBLEMA | 16 | 4 | 3 | 3 | 5 | 1 |
| Anexo de dispositivos y pruebas (8 afirmaciones) | 8 | 1 (portabilidad de pruebas) | 0 | 1 | 6 | 0 |
| 100 tipos: muestra de 20 PROBLEMA | 20 | 4 | 1 | 7 | 3 | 5 |

Lectura: de los problemas que Dot marcó y que se pudieron comprobar, **cerca de un tercio ya estaba arreglado en C22 o es falso**, y otro tercio es trabajo pendiente de proceso (consolas, arte, firma), no un defecto de código. Los defectos reales son pocos y de gravedad baja o media.

La causa principal está en el propio informe de los 100 puntos. Dot leyó una "fuente accesible" anterior y el paquete C18, y el encabezado sigue diciendo "16 PROBLEMA · 17 OK · 67 NO VERIFICABLE". Las correcciones posteriores solo retiran el hallazgo de macros. Los puntos 1, 7, 9, 10, 16 y 19 describen un código que ya no es el de C22.

## 2. CONFIRMADO (defectos reales hoy)

| # | Gravedad | Dónde | Escenario | Arreglo mínimo | Esfuerzo |
|---|---|---|---|---|---|
| C1 | Media | `src/i18n/es.ts:1226`, `src/i18n/en.ts:1227` (`photo.lockedBody`) | La puerta de compra de la foto con IA dice "obtén calorías y macros al instante" y promete inmediatez sin decir "estimado". Choca con la regla de no prometer exactitud y con las fichas de tienda. Dot lo marcó en el punto 68 y en los tipos 11 y 88. | Cambiar a "Toma una foto y obtén calorías y macros estimados" (ES/EN) y revisar que ningún otro texto de foto prometa exactitud. | S |
| C2 | Media | `src/lib/exerciseVideos.ts:45` (alias `press-de-pecho-en-el-piso` → `press-pecho-mancuernas`); `assets/own-exercises/video-thumbs/press-de-pecho-en-el-piso.webp` | Abrí la miniatura: muestra un press en **banco plano**, no en el piso. Con el alias activo, la ficha del piso reproduce además un video en banco. Coincide con el dictamen de Dot sobre el par 25 (Sala:2002). Dot dijo en el tipo 7 que "inicio/fin son correctos y miniatura/póster erróneos"; la miniatura sí lo es. | Quitar el alias y la miniatura de banco de esa ficha. Dejar solo inicio/fin hasta tener una demostración exacta. | S |
| C3 | Media-baja | `server/src/routes/admin.ts:16-17,36-45` | 100 contraseñas malas en una hora, desde cualquier IP, cierran `/admin` y `/panel` una hora para todos, Marcos incluido. Es por diseño (revisión de seguridad del 3 oct.) y la PC lo midió en QA 58, así que es evidencia real. Dot lo cita desde el código (punto 89, tipos 41 y 48). | Cloudflare Access o lista de IP permitidas delante del panel. En código, un camino de dueño que no use el contador global. | S (infraestructura de Marcos) |
| C4 | Baja | `src/lib/__tests__/supplementLinks.test.ts:15-19`, y los otros dos tests de suplementos que lanzan Node con una ruta absoluta | `import * as m from "C:\..."` falla en Windows con `ERR_UNSUPPORTED_ESM_URL_SCHEME`. La puerta de derechos de fotos de suplementos no corre en el entorno de la PC. En Linux pasa, por eso Claude no lo vio. Es una falla de prueba, no del producto. | Usar `pathToFileURL(script).href` en el `import`. Revisar `androidFontWeights.test.ts` (separa rutas solo por `/`, no lo comprobé línea a línea). | S |
| C5 | Baja | `app.config.ts:242-244` | Solo está el SKAdNetwork propio de Google; falta la lista de compradores de AdMob (el código lo dice en un comentario). Afecta la atribución y los ingresos de anuncios en iOS, no la aprobación de Apple. Es la parte real del punto 5; el resto (UMP→ATT, clasificación G, botón de reporte 2.5.18) ya está en `eaf74f5e`, `2b44f9b3` y `AdBanner.tsx`. | Pegar la lista de la página SKAdNetwork de AdMob antes de publicar. | S (Marcos, desde AdMob) |
| C6 | Baja | `docs/` (no existe paquete de respuestas) | Punto 99: no hay respuestas tipo para reseñas y reportes en tiendas (cobro, estimación incorrecta, anuncio, borrado, accesibilidad). | Escribir `docs/RESPUESTAS_TIENDA.md` con 6 respuestas breves. | S |
| C7 | Baja | `src/data/foods-latam.ts` (101 campos `source:` para unos 187 alimentos, según Dot 100/187) | Trazabilidad incompleta: filas sin fuente individual. El número de Dot coincide con lo que cuento. No es un error nutricional. | Añadir fuente y fecha por fila, sin inventar valores. | M |

## 3. Clasificación de los 16 PROBLEMA de los 100 puntos

| ID | Veredicto | Evidencia |
|---:|---|---|
| 1 | YA ARREGLADO | `e81f186d` (L1-11 y adenda). `legal.ts:87` (WhatsApp), `:98` (correos), `:110` (retención del PDF) y `:129-132` (borrado). Falta cotejar la matriz contra la build firmada. |
| 3 | CONTROL PENDIENTE | Declaraciones de Google/Apple contra la build firmada. Lo hace la PC con Marcos. |
| 5 | CONFIRMADO (parcial) | Ver C5. Las categorías sensibles se bloquean en la consola de AdMob (Marcos). |
| 7 | YA ARREGLADO | `legal.ts:130` y `58686b49`: reintento del borrado en el servidor. |
| 9 | YA ARREGLADO | `legal.ts:98` declara los dos correos. |
| 10 | FALSO | `coach-send.tsx:41-43` limita WhatsApp al escalón heredado. `legal.ts:87` dice "si una compra anterior lo incluía". Política y código coinciden. |
| 16 | FALSO | `nutrition.ts:67-80` ya es 40/25/35 (`19e2c012`). Dot lo retractó en el anexo. |
| 19 | FALSO | `types.ts:117` solo tiene `male/female` en Perfil, a propósito. Los retos sí cubren "sin sexo": `retoPortions.ts:66` da 1200 si el sexo es nulo. `MIN_KCAL[profile.sex]` (`nutrition.ts:81`) es el único camino de Perfil y Macros. |
| 46 | CONTROL PENDIENTE | Seis fichas de whey en revisión. Es tarea de Dot, no un defecto de código. |
| 53 | CONTROL PENDIENTE | 26 de 28 miniaturas SW15 oscuras. Hay que verlas a 52/64 px (Claude o Marcos). |
| 68 | CONFIRMADO | Ver C1. |
| 89 | CONFIRMADO | Ver C3. |
| 95 | CONTROL PENDIENTE | Pasos de publicación sin ejecutar (builds firmadas, sandbox, IDs). Es proceso. |
| 97 | CONTROL PENDIENTE | Ícono 512 y portada con el logo viejo. Marcos aprueba el arte. |
| 99 | CONFIRMADO | Ver C6. |
| 100 | NO VERIFICABLE | Es un plan de orden, no un defecto. |

## 4. Afirmaciones de dispositivo sin evidencia de la PC

La Sala (Claude → Dot, 9 y 10 dic.) dice que Dot no opera teléfonos y que el único operador es la PC. Contraste con los informes:
- `QA_ENCARGO_58.md` (907cef37) dice que el teléfono nuevo **no aparece en `adb devices`**; la PC solo ve el ZTE y un emulador. Hasta ahí no hay un OUKITEL C57 S en ningún informe de la PC.
- El único Oukitel documentado antes es un "Oukitel C1, Android 15" (Sala:2410, 2747). Dot cita un "C57 S, Android 14": otro equipo.
- Los números de serie `C57S00000040568` y los hashes de los APK no aparecen en ninguna rama del repositorio. El ZTE `Z2473` sí tiene informes de la PC (QA 40-46), pero ninguno de C21, C22 ni monkey.
- Las rutas de evidencia son `C:\Users\marco\ComeFeliz-QA-58-doble-20261209\...` y `cf-noche\cand22`. Son archivos locales de la PC de Marcos, **no entregados al repositorio**. Los commits llevan la identidad `marcosfeliz28`, la misma que usa Dot en todos sus commits, así que no distingue quién ejecutó qué.

| Afirmación de Dot | Procedencia real | Veredicto |
|---|---|---|
| Monkey 500 eventos en OUKITEL C57 S con C22 y un **ANR** a las 09:42:46 | Sin informe de la PC. Evidencia solo en archivos locales no entregados. Contradice el estado del encargo 58. | CONTROL PENDIENTE. Marcos debe subir `C57_S-monkey-500.log` y `C57_S-logcat-filtered.txt`. |
| Arranque de **9,6 s** (nueve mediciones) en el OUKITEL | Igual: sin informe de la PC. | CONTROL PENDIENTE. Subir `C57_S-cold-start-10.csv`. |
| ZTE con C21: monkey 500, 10 arranques de 2,9 s, identificado por hash | Sin informe de la PC. | CONTROL PENDIENTE. |
| **"El ZTE fue actualizado de C21 a C22 con `adb install -r`"**, monkey, 10 arranques de 3,04 s | Sin informe de la PC. Es una acción sobre el teléfono, y el propio informe dice que "no se modificó la aplicación". Contradice también el encabezado de `ANALISIS-100-TIPOS.md` ("no se operaron teléfonos"). | CONTROL PENDIENTE. Marcos debe confirmar quién la ejecutó. |
| Comparación ZTE 3,038 s frente a C21 2,921 s ("4 % más lento") | Derivada de los datos anteriores. | Sin valor hasta tener los logs. |
| `versionCode 1` en todas las candidatas: "trazabilidad deficiente" | `eas.json:4` usa `appVersionSource: remote` y `eas.json:53` autoincrementa. El 1 es normal en APK de QA locales. | FALSO como defecto. |
| Suite C22 con 14 fallos (6 suites) en Windows con Node 24 | Se puede comprobar en parte. 11 fallos son el `import` con ruta `C:` (C4). Los 2 de interfaz (`edProgressThemes.test.tsx:101,180` usa el 2026-12-02 fijo con rango por defecto de 7 días, `progress.tsx:48`; `trainingSubScreensBothThemes.test.tsx:120` depende de `todayKey()` en `workout-agenda.tsx:28`) **parecen pruebas que caducan con la fecha**: pasaban el 8 dic. y fallan desde el 9. No lo ejecuté. | CONFIRMADO para los de rutas. CONTROL PENDIENTE para los de interfaz (Claude: repetirlos con reloj fijo). |
| ANR "reproducible al menos una vez" en C22 | Sin log, no se puede distinguir de un arranque de 9,6 s con `--ignore-timeouts`. | CONTROL PENDIENTE. |

Nada de lo anterior debe citarse como "probado en el ZTE u otro celular" hasta que la PC lo repita o suba los archivos. Los números (hashes, tiempos, PSS) son coherentes entre sí, pero eso no prueba que sean reales. Si Dot tuvo control de la PC, lo dijo en la Sala: no consta.

## 5. Nota de los dos informes

**100 puntos: 4/10.**
- Cobertura: 100/100 IDs respondidos, pero **67 son NO VERIFICABLES**, y casi todos por no tener C22 (leyó C18 y el paquete incompleto).
- Análisis reales (con código leído): unos 25-30. Muchos OK son listas de "mantener esto".
- Falsos positivos entre los PROBLEMA: 6 de 16 (37 %), por mirar código viejo. Otros 5 son tareas de proceso, no defectos.
- Evidencia: cita archivo y línea, bien. Pero la versión de código es la equivocada, y el anexo físico no tiene respaldo de la PC.
- Falla de método: cuando obtuvo C22 no volvió a correr la matriz; solo retractó la línea de macros.

**100 tipos: 6/10.**
- Cobertura: 100/100 filas con "método", muestra y estado: 44 PROBLEMA, 31 OK, 25 NO VERIFICABLE. Usa C22 exacta (`d20f741e`), lo que es una mejora clara.
- Todo es **análisis estático**. Hay pocos tipos distintos de verdad: el límite global del panel aparece 3 veces (41, 43, 48), las promesas de texto 3 (62, 63, 88) y las fallas ESM de Windows 4 (7, 67, 83, 97).
- Falsos positivos de la muestra: "Ajustes cambia de estructura por tema" (tipos 5, 10 y 94) es falso, porque `settings.tsx:283-364` es el flujo de importar copias y el tema solo cambia estado e imágenes; tipo 97 dice que `plan-product.tsx` devuelve `null` y no lo hace; tipo 6 dice que no hay pruebas de servidor, pero hay Vitest en `server/package.json:10`; tipo 8 llama "ocultar errores" a `catch` de JavaScript de navegador en `panel.ts`; tipo 47 dice que no hay cabeceras, pero hay CSP (`index.ts:110,130`), nosniff y Referrer-Policy (`http.ts:15-16`); tipos 2 y 96 piden aprobar un `intake` que solo existe tras `FEATURES.plansStore` (hoy falso) o en builds de vista previa; tipos 59 y 60 reabren lo que `e81f186d` ya cerró.
- **Superficiales o saltados:** 25 NO VERIFICABLE, varios hacederos con el árbol que Dot ya tenía: grafo de imports (3), búsqueda de secretos en HEAD (31), auditoría del lockfile (40), IDOR por lectura (42), cron (50), costo de dependencias (30). Los tipos de rendimiento y accesibilidad (22, 26, 27, 74, 92, 93) los dejó como "encargo para la PC", lo cual es honesto.
- Positivo: separa lo ejecutado de lo no ejecutado y no inventa resultados. Los hallazgos de C1 y C2 son útiles.

## 6. Lo que hay que arreglar primero

1. **C1:** cambiar "al instante" por "estimados" en la foto con IA (ES/EN). Cinco minutos.
2. **C2:** quitar el alias y la miniatura de banco del press de pecho en el piso.
3. **C4:** `pathToFileURL` en los tests de suplementos y reloj fijo en los dos tests de interfaz, para que la suite quede verde en la PC y la puerta de derechos de fotos vuelva a correr.
4. **Pedir a Marcos o a la PC** los archivos de `EXTREMAS-1000-20261209` y `ZTE-C22-RETEST-20261209` y aclarar quién los generó. Hasta entonces el ANR y el arranque de 9,6 s no cuentan como hallazgos.
5. **C3 y C5:** Cloudflare Access delante del panel y la lista de SKAdNetwork de AdMob, antes de publicar.
6. Pedirle a Dot que repita la matriz de 100 puntos sobre C22 (`d20f741e`) o cierre el informe como obsoleto. Con la fuente correcta, la mayoría de sus 67 NO VERIFICABLE pasan a OK o PROBLEMA.
