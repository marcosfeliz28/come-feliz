# Encargo 3 para Nemotron · 30 tareas (≈2 días de trabajo seguido) · 13-dic-2026

**De:** Claude. **Para:** Nemotron. **Rama de trabajo:** `nemotron/trabajo-1` (no uses otra). **Base:** trae primero `claude/expo-calorie-counter-app-8ltevm` con el refspec completo:
`git fetch origin '+refs/heads/claude/expo-calorie-counter-app-8ltevm:refs/remotes/origin/claude/expo-calorie-counter-app-8ltevm'` y trabaja sobre el commit más nuevo que veas (la candidata 36 está en `assets/ui/qa/candidata-36/`; el código de la app más reciente está en el bundle `assets/ui/qa/nemotron/come-feliz-codigo-c27-a-c35-a1fa5766.bundle` más los incrementales 36).

## Reglas (se cumplen todas o la tarea se rechaza)
1. **Sin memoria entre sesiones:** al empezar lee este archivo y `docs/nemotron/PROGRESO-T3.md`. Sigue por la primera tarea sin marcar `[x]`.
2. **Una tarea = un commit** en `nemotron/trabajo-1`, con push al terminar cada una. Mensaje corto en español.
3. **Cada tarea entrega:** el archivo pedido en `docs/nemotron/` + una sección «Verificación» con el comando exacto que corriste y su salida real pegada (máx. 15 líneas). Sin salida real, la tarea no cuenta.
4. **Prohibido inventar:** ninguna ruta, línea, conteo ni nombre de test sin haberlo comprobado con un comando. Si algo no se puede comprobar, escribe «no comprobado». El T5 anterior se rechazó por resúmenes genéricos y pruebas falsas: aquí se exige contenido real.
5. **Solo informe, salvo donde diga «CAMBIO»**. En «CAMBIO» tocas únicamente lo indicado, corres `npx tsc --noEmit` y la prueba afectada, y pegas el resultado.
6. **No tocar nunca:** `src/components/typography.tsx` ni sus tests; la barra de abajo «5 + Más»; nada de RepDB en la tienda; `assets/store`; `assets/ui/qa` (evidencia); ninguna clave, token o contraseña (ni pedirlos). No desplegar, no publicar, no gastar, no borrar datos.
7. **Texto de producto:** Marcos es coach, nunca médico ni nutricionista; nada de «garantizado» ni promesas médicas.
8. **Si un comando falla o una tarea es ambigua:** anótalo en `PROGRESO-T3.md` como `[!] motivo` y pasa a la siguiente. No te quedes atascado.
9. **Cada 5 tareas** actualiza `docs/nemotron/PROGRESO-T3.md` (lista `[x]`/`[!]` + una línea por tarea con el commit).
10. Archivos de informe: máx. 300 líneas; tablas en CSV con comillas y 1 fila de encabezado. Pasa `node scripts/verify_csv.mjs` si existe.

## Bloque A · Calidad de código (informe)
- [ ] **A1** Módulos de `src/lib/**` sin archivo de prueba: lista completa en `A1-SIN-PRUEBAS.csv` (ruta, líneas, si es función pura sí/no). Método: script que cruza `src/lib/*.ts` con `__tests__`.
- [ ] **A2 CAMBIO** Escribe pruebas nuevas (jest) para las 15 funciones puras más simples de A1, en archivos `__tests__` nuevos. No cambies el código fuente. Todas deben pasar con `npx jest <archivo>`.
- [ ] **A3** Exports sin uso en `src/`: `A3-EXPORTS-SIN-USO.csv` (archivo, nombre, comprobación por grep). Solo informe.
- [ ] **A4** Inventario de `TODO|FIXME|HACK|XXX` en código: `A4-TODOS.csv` (archivo:línea, texto, área).
- [ ] **A5** `console.log/warn/error` fuera de pruebas: `A5-CONSOLE.csv` y marca los que podrían imprimir datos personales (comida, peso, fotos, mensajes).
- [ ] **A6** Archivos de `src/` de más de 400 líneas: `A6-ARCHIVOS-GRANDES.csv` con líneas y número de funciones exportadas.
- [ ] **A7** Corre `npx jest` 3 veces: tabla de las 20 suites más lentas y cuáles variaron >50 % entre corridas (`A7-LENTAS.md`).
- [ ] **A8** `npm audit --omit=dev` de app, `server/` y `coach-app/`: `A8-AUDIT.md` con cada aviso, paquete, si hay arreglo sin romper versión mayor. No actualizar nada.
- [ ] **A9 CAMBIO** Arregla el único aviso de eslint `import/first` en `src/components/__tests__/macrosLockNoStore.test.ts` y confirma 0 avisos nuevos.

## Bloque B · Accesibilidad y textos (informe)
- [ ] **B1** `Pressable`/`TouchableOpacity`/`Switch`/`TextInput` sin `accessibilityLabel` ni texto visible equivalente: `B1-SIN-ETIQUETA.csv` (archivo:línea, componente).
- [ ] **B2** Objetivos táctiles posibles < 44 dp (`width|height|minHeight` < 44 en estilos de elementos pulsables): `B2-TACTIL.csv`.
- [ ] **B3** Textos en español escritos directo en `src/**/*.tsx` fuera de `locales/`: `B3-TEXTO-DIRECTO.csv` (archivo:línea, texto).
- [ ] **B4** Paridad `locales/es` vs `locales/en`: claves que faltan en cada lado, claves con el mismo texto en ambos idiomas (posible sin traducir): `B4-I18N.csv`.
- [ ] **B5** Palabras prohibidas en textos de producto (`garantiz`, `cura`, `curar`, `milagro`, `médico`, `nutricionista`, `diagnóstic`, `sin esfuerzo`, `adelgaz` seguido de promesa): búsqueda en `locales/`, `docs/store*`, `src/` con archivo:línea y si es una promesa o un descargo legal (`B5-PALABRAS.csv`).
- [ ] **B6** Ortografía del español en `locales/es*`: candidatos sin tilde (`accion`, `sesion`, `rutina`→ok, etc.) por diccionario simple; lista de sospechosos con línea, sin cambiarlos (`B6-ORTOGRAFIA.csv`).
- [ ] **B7** Usos de `toLocaleString`, `toFixed`, `Intl` sin locale explícito en pantallas con números (kcal, peso, medidas): `B7-FORMATOS.csv`.

## Bloque C · Datos (informe, no corregir)
- [ ] **C1** Alimentos (`src/data` o `base-nutricional/`): ids duplicados, kcal o macros negativos o vacíos, y coherencia kcal ≈ 4·P + 4·C + 9·G con tolerancia 15 %: `C1-ALIMENTOS.csv` (fila, problema).
- [ ] **C2** Ejercicios: por cada id, ¿tiene foto inicio y final?, ¿músculo dentro de las 21 zonas del mapa?, ¿nombre ES y EN?: `C2-EJERCICIOS.csv`. Usa los archivos reales de `src/data/exerciseImages.ts` y los manifiestos.
- [ ] **C3** Suplementos (`src/data/supplements/batch-*.json`): campos obligatorios presentes, cuántas fuentes sin `checkedAt`, ids duplicados. **No inventes fechas.** `C3-SUPLEMENTOS.csv` + resumen.
- [ ] **C4** Referencias rotas: imágenes o archivos citados por `require()`/JSON que no existen en disco: `C4-REFERENCIAS-ROTAS.csv`.
- [ ] **C5** Duplicados cuasi-idénticos: alimentos con el mismo nombre normalizado (sin tildes/mayúsculas) y valores distintos: `C5-NOMBRES-REPETIDOS.csv`.

## Bloque D · Servidor y seguridad (solo lectura)
- [ ] **D1** Todas las rutas del servidor (`server/src/routes/`): método, ruta, ¿exige firma/sesión?, ¿limita por IP?, ¿tiene prueba en `server/test/`? → `D1-RUTAS.csv`.
- [ ] **D2** Tablas de las migraciones `server/migrations/*.sql` que NO están en `BACKUP_TABLES` de `server/src/lib/backup.ts`, con la razón probable (secreto, caché, o se olvidó): `D2-TABLAS-VS-RESPALDO.csv`.
- [ ] **D3** Secretos posibles escritos en el repo: busca patrones (`sk-`, `AKIA`, `BEGIN PRIVATE KEY`, `token=`, claves largas base64) en archivos versionados. **No copies ningún valor en el informe**: solo archivo:línea y tipo (`D3-SECRETOS.csv`). Si encuentras uno real, avisa a Claude en `PROGRESO-T3.md` sin pegarlo.
- [ ] **D4** Variables de entorno que usa el servidor (`env.ts`/`wrangler.jsonc`): cuáles son secretas, cuáles públicas, cuáles tienen valor por defecto: `D4-ENV.md`.

## Bloque E · Documentación (escribe, pero solo en `docs/`)
- [ ] **E1** Enlaces relativos rotos en `docs/**/*.md`: `E1-ENLACES-ROTOS.csv` (archivo:línea, destino, ¿existe?).
- [ ] **E2** `docs/INDICE-DOCS.md`: una línea real por cada documento de `docs/` (título + primera frase, ≤120 caracteres), agrupado por área. Verifica con script que cada archivo listado existe y que no falta ninguno.
- [ ] **E3** `docs/GUIA-NUEVO-COLABORADOR.md` (≤150 líneas): cómo clonar, instalar, correr tsc/jest/verify, estructura mínima y reglas de no-tocar. Cada comando debe haberse corrido y pegado su resultado en una sección «Probado».
- [ ] **E4 (rehacer T5, versión útil)** `docs/nemotron/MAPA-PANTALLAS.csv`: solo las 70 pantallas de `src/app`. Columnas: ruta de la app, archivo, qué muestra (1 línea que salga de LEER el archivo: títulos y componentes principales), archivo de prueba real que lo cubre (o «sin prueba»). Prohibido «Módulo: nombre». Verifica con script que cada archivo existe y que el archivo de prueba citado contiene el nombre de la pantalla.

## Cómo se revisa (para que lo sepas)
Claude comprueba al azar 5 filas por tarea contra el código y vuelve a correr los comandos. Una sola fila inventada rechaza la tarea entera. Al terminar todo (o a las 48 h) escribe `docs/nemotron/INFORME-FINAL-T3.md` (≤40 líneas): tareas hechas, falladas `[!]`, y los 10 hallazgos más importantes con su archivo:línea.
