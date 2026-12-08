# Memoria en Android (A1 de los encargos QA 39 y 41, P1 del 44)

**Problema.** En el ZTE Z2473 (4 GB) Android cierra la app por falta de memoria (`LOW_MEMORY`, RSS 550 MB) cuando se abre
otra app encima: el visor de PDF de Drive, el selector de archivos de la restauración o Maestro. Base del encargo 38: PSS
176 → 287 MB y RSS 284 → 399 MB en tres pantallas, sin bajar.

**Estado: segunda tanda (encargo 44) hecha, no comprobada en el teléfono ni compilada aquí** (no hay SDK de Android en
este entorno: el `MainApplication.kt` generado se revisó a mano tras un `expo prebuild` en una copia temporal). Hay que
seguir «Cómo comprobarlo en el teléfono», abajo, antes de darlo por resuelto. Las cifras son estimaciones.

Encargo 44 (ZTE Z2473, candidata-10): PSS 185 MB al arrancar, 267 MB tras Mapa → Glúteos → ficha y **307 MB de vuelta en
Hoy, sin bajar**; Android cerró la QA (`LOW_MEMORY`, RSS ≈ 476 MB) con el visor de PDF de Drive o el selector de archivos
abiertos.

## Dónde se va la memoria

Un bitmap decodificado ocupa ancho × alto × 4 bytes, sin importar lo que pese el archivo `.webp`.

1. **Imágenes del paquete decodificadas a tamaño completo.** La app usa `Image` de React Native (no `expo-image`). En
   Android, con el `resizeMethod` por defecto (`auto`), Fresco solo reduce las imágenes `content://` y `file://`
   (`ReactImageView.shouldResize`). Las del paquete (`res/drawable` en el APK) se decodificaban enteras aunque se dibujaran
   en una caja pequeña.
2. **La caché de bitmaps de Fresco no se vacía al pasar a segundo plano.** React Native no conecta Fresco a `onTrimMemory`
   (el `ImagePipelineConfig` por defecto no tiene `MemoryTrimmableRegistry`). La caché llega a cerca de ¼ del heap de Java
   y se queda llena mientras la app está detrás del visor.
3. **El catálogo de suplementos.** Son 1,9 MB de JSON importados de forma estática. expo-router carga todos los módulos de
   rutas al arrancar, así que el catálogo vivía en el heap de JS desde el primer cuadro.
4. **Lo que ya estaba bien.** La biblioteca de ejercicios RepDB (`exercises.json`) ya se carga solo al usarla. El video de
   demostración se monta solo para la demo activa, se libera al desmontarse y se para al salir de la pantalla
   (`useDemoSlot` usa `useFocusEffect`). Los alimentos genéricos son un archivo SQLite y no se cargan en JS. El PDF se copia
   archivo a archivo con `expo-file-system` y no pasa por la memoria de JS.

## Qué se cambió

- **`resizeMethod="resize"`** en las imágenes del paquete de 31 componentes y pantallas: mapa corporal, fotos y miniaturas
  de ejercicios, fotos editoriales, fotos de comida, suplementos, Planes, Ajustes, Progreso, `DecorImage` y otros. Fresco
  decodifica entonces al tamaño de la caja en píxeles; con el `DownsampleMode.AUTO` de React Native vale para WebP, PNG y
  JPEG. iOS y la web no cambian.
  - **Se dejaron fuera** las imágenes que se escalan o animan (`LogoCEntrance`, `Galaxy`), la barra inferior (`EdTabBar`,
    con iconos de 36 dp, para que siga idéntica píxel a píxel), la tarjeta de compartir (`share.tsx`, que se captura) y
    las fotos del propio teléfono (`photo`, `progress-photos`, `pending-photos`), que `auto` ya reduce.
- **Catálogo de suplementos diferido:** `supplementBatches()` hace los `require` la primera vez que se abre una pantalla
  de suplementos, igual que `libraryExercises()`. Una prueba comprueba que importar el módulo no lee ningún lote.

## Estimación del ahorro (ZTE: 720 px de ancho, densidad 2,0)

| Imagen | Original decodificada | Caja típica | Con `resize` (muestreo de Fresco) | Ahorro |
|---|---|---|---|---|
| Atlas del mapa corporal (frente y espalda), 1440×2880 | 16,6 MB cada uno | 210×420 dp = 420×840 px | ≈480×960 = 1,8 MB | ≈14,7 MB cada uno, **≈29 MB** los dos |
| Par de fotos de ejercicio SW-15, 1596×1064 | 6,8 MB cada una, 13,6 MB el par | ≈160 dp de ancho = 320 px | ≈400×266 = 0,4 MB | **≈12,7 MB por ficha** |
| Fotos Higgsfield, 1018×1360 | 5,5 MB cada una | ≈160–330 dp | ≈0,6–1,4 MB | ≈4–5 MB cada una |
| Foto de suplemento o de comida, 1024×1024 | 4,2 MB | miniatura de 56–96 dp | ≈0,1–0,2 MB | ≈4 MB por foto a la vista |
| Foto editorial 1536×1024 (retrato del coach) | 6,3 MB | ancho completo, 720 px | ≈768×512 = 1,6 MB | ≈4,7 MB |
| Catálogo de suplementos | 1,9 MB de JSON, varias veces más ya como objetos de JS | — | 0 hasta abrir Suplementos | **≈4–8 MB de heap de JS** para quien no los abre |

En el recorrido del encargo 38 (Inicio → Hoy → Registrar → Mapa corporal) solo el mapa corporal suma unos 29 MB menos de
bitmaps. Una ficha de ejercicio ahorra unos 13 MB y cada pantalla con fotos de comida o suplementos, unos 4 MB por foto a
la vista. Además, la caché de Fresco guarda muchas más imágenes en el mismo espacio, así que se decodifica menos.

## Encargo 44: qué se añadió

Todas las pantallas viven en un solo Stack nativo (`src/app/_layout.tsx` y `(tabs)/_layout.tsx`, que también es un Stack;
la barra inferior es `GlobalBottomNav` con `router.navigate`). Las pantallas de debajo de la actual siguen montadas con
sus imágenes decodificadas, y Fresco solo puede soltar de su caché los bitmaps que ninguna vista usa.

1. **`plugins/withLowMemoryRelief.js`** (en todas las variantes, QA incluida; no cambia identidad ni permisos). Añade al
   `MainApplication.kt` generado:
   - `onTrimMemory(level)`: desde `TRIM_MEMORY_UI_HIDDEN` (la app deja de verse: el visor de PDF o el selector la tapan) o
     un nivel mayor, `Fresco.getImagePipeline().clearMemoryCaches()`;
   - `onLowMemory()`: lo mismo;
   - protegido con `FrescoModule.hasBeenInitialized()` (la marca de React Native, que inicializa Fresco de forma diferida)
     y un `try/catch`: liberar memoria nunca debe cerrar la app.
   Es idempotente (comentario `@generated withLowMemoryRelief`) y falla con un error claro si la plantilla de Expo cambia,
   en vez de saltarse el cambio. Prueba: `src/lib/__tests__/lowMemoryRelief.test.ts` (sobre la plantilla del SDK 57);
   `scripts/check-qa-config.cjs` comprueba que está en las cuatro variantes.
2. **`ScreenImage`** (`src/components/ScreenImage.tsx`, `src/lib/heavyMedia.ts`), **solo en Android** (en iOS la
   pantalla de debajo se ve al deslizar hacia atrás, y ni iOS ni la web tienen este problema). Las 46 imágenes del paquete con
   `resizeMethod="resize"` (mapa corporal, fotos y miniaturas de ejercicios, listas de zonas, fotos editoriales, de comida
   y de suplementos) se dibujan solo mientras se pueden ver. Si no, queda una caja vacía con el mismo estilo (nada se
   mueve) y el bitmap se suelta:
   - mientras su pantalla está debajo de otra, a los 600 ms de perder el foco (la transición termina antes, así que no se
     ve el hueco) y vuelve al recuperar el foco. El estado de la pantalla (desplazamiento, zona elegida) se conserva;
   - mientras otra app está abierta encima: `withHeavyMediaReleased` envuelve el visor de PDF (`libraryPdfIntent.ts`), el
     selector de archivos de la restauración (`files.ts`, `pickJsonFile`) y las hojas de compartir (`files.ts`,
     `chatFiles.ts`, `share.tsx`, `progress-photos.tsx`). El visor de PDF se abre en su propia tarea y la llamada vuelve en
     seguida, así que ahí las imágenes siguen soltadas hasta que la app vuelve al primer plano (o 2 s si nada la tapó).
     La otra app se abre 80 ms después de soltarlas: Fabric deja de aplicar cambios a las vistas nativas en cuanto la
     actividad se pausa (`FabricUIManager.onHostPause`), así que hay que dibujar el cambio antes. Efecto visible: las
     fotos de la pantalla actual desaparecen un instante antes de abrirse el visor, y con la hoja de compartir (que se
     abre encima, con la app aún visible) se ven cajas vacías mientras está abierta.
   Así, cuando llega `onTrimMemory(UI_HIDDEN)`, casi ningún bitmap está en uso y la caché se vacía de verdad.
   Pruebas: `src/components/__tests__/screenImage.test.tsx` (la imagen y el atlas del mapa se desmontan al perder el foco
   y vuelven al recuperarlo; se sueltan con el visor abierto). Las pruebas de accesibilidad revisan también `<ScreenImage>`.

**Lo que no se hizo, y por qué:**

- **Caché de bitmaps más pequeña (limitación principal).** React Native sí deja pasar una configuración (`PackageList(this, MainPackageConfig(…))`),
  pero la suya (`FrescoModule.getDefaultConfigBuilder`) pide un `ReactContext`, que no existe aún en
  `MainApplication`, y usa un `ReactOkHttpNetworkFetcher` interno. Una configuración hecha a mano perdería
  `DownsampleMode.AUTO` (del que depende `resizeMethod="resize"`), el XML binario y las cookies. Sin compilar aquí, no
  compensa. Tampoco hay forma de vaciar la caché desde JS. Consecuencia: **la fila «después, en Hoy» del encargo 44
  (307 MB en primer plano) puede seguir casi igual**: los bitmaps soltados quedan en la caché de Fresco hasta su máximo
  (≈ ¼ del heap de Java) mientras la app está delante. Lo que baja es la memoria con la app tapada (visor, selector), que
  es cuando Android la cierra.
- **`freezeOnBlur` / `detachInactiveScreens`.** `detachInactiveScreens` es del Stack de JS y de las pestañas; aquí todo es
  Stack nativo y no hay `Tabs`. `freezeOnBlur` solo detiene los renders de las pantallas de debajo, no libera memoria por
  sí mismo. En el encargo 44 se dejó apagado por miedo a que congelara la pantalla antes de los 600 ms de `ScreenImage`;
  la revisión del 8 de diciembre (L2-17, abajo) vio que en Fabric el Stack nativo nunca congela la pantalla justo debajo
  de la actual, así que ese choque solo puede pasar con dos pantallas abiertas en menos de 600 ms. Ahora existe, apagado,
  detrás de un interruptor de compilación para medirlo.
- **Un método nativo para vaciar la caché desde JS.** No hace falta: `UI_HIDDEN` llega en cuanto el visor o el selector
  tapan la app. Excepción: la hoja de compartir de Android es una ventana encima que no oculta la app, así que hasta que
  se elige un destino no hay `UI_HIDDEN` (las imágenes sí se sueltan, pero la caché se vacía al abrirse el destino).
- **`expo-image`**: sería una dependencia nueva (`npx expo install`).

## Videos que se añaden al APK (QA 41)

La QA y la tienda llevan ahora los videos propios: 43 clips (10,2 MiB) más sus pósteres (1,9 MiB) y miniaturas (0,5 MiB),
unos **+12,6 MiB**. Solo la QA lleva además los 50 clips de los presentadores de «Retos y planes» (26,9 MiB más 1,5 MiB de
pósteres, unos **+28 MiB**): siguen fuera de la tienda mientras falte el consentimiento escrito de la presentadora. Los
videos no ocupan memoria hasta que se reproducen: el reproductor se crea solo para la demo activa.

## Cómo comprobarlo en el teléfono

```bash
PKG=com.marcosfeliz.comefeliz.qa
adb shell dumpsys meminfo $PKG | sed -n '1,40p'      # «TOTAL PSS», «TOTAL RSS» y la fila «Graphics»/«Native Heap»
adb shell dumpsys meminfo $PKG | grep -E 'TOTAL (PSS|RSS)'
```

1. Arranque en frío, 15 s en Inicio: anota PSS/RSS.
2. Mapa → Glúteos → ficha (Puente de glúteos): anota. Luego Hoy y anota. El atlas y las fotos de la ficha dejan de
   dibujarse 0,6 s después de salir, pero en primer plano siguen en la caché de Fresco hasta su máximo, así que aquí
   puede bajar poco: lo que importa es el paso 3.
3. Con la app en Hoy, pulsa Inicio del teléfono y espera 2–3 s (llega `onTrimMemory(UI_HIDDEN)`): `dumpsys meminfo`
   debe dar bastante menos PSS que en primer plano (la caché de Fresco vacía). También se puede forzar, con la app ya en
   segundo plano (pulsa Inicio antes; Android no lo acepta para la app en primer plano):
   `adb shell am send-trim-memory $PKG HIDDEN` (`RUNNING_LOW` no vacía nada: solo cuentan `UI_HIDDEN` y mayores).
4. Diagnóstico técnico → «Abrir PDF de prueba (QA)» tres veces, y Ajustes → «Restaurar respaldo del dispositivo» dos
   veces sin `am kill-all`: la app debe seguir viva al volver (`adb logcat -b events | grep am_kill` no debe mostrar
   `LOW_MEMORY` para `$PKG`). Mientras el visor está abierto: `dumpsys meminfo $PKG` y anota.
5. Al volver, las imágenes reaparecen (se decodifican otra vez desde el APK: un instante en blanco es lo esperado).

## `freezeOnBlur` detrás de un interruptor (L2-17, 8 de diciembre de 2026)

**Estado: apagado en todas las compilaciones. Se enciende para siempre solo si la medición de abajo baja el PSS sin romper el
temporizador de descanso ni la restauración** (criterio de la fila L2-17 de `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md`).

**Qué hace.** Con `EXPO_PUBLIC_FREEZE_ON_BLUR=1` al compilar (`FEATURES.freezeOnBlur` en `src/config.ts`), los dos Stacks
(`src/app/_layout.tsx` y `src/app/(tabs)/_layout.tsx`) pasan `freezeOnBlur: true` (`src/lib/screenFreeze.ts`). Una pantalla
congelada conserva su estado (desplazamiento, campos, zona elegida) pero React no la vuelve a dibujar hasta que vuelve a
verse. Ahorra trabajo de JS y renders de las pantallas tapadas; la memoria de los bitmaps la siguen soltando `ScreenImage`
y `onTrimMemory`.

**Cuándo congela de verdad.** Se comprobó en el código instalado (`expo-router/build/react-navigation/native-stack/views/
NativeStackView.native.js` y `react-native-screens` 4.26): en Fabric (la arquitectura que usa la app) **la pantalla justo
debajo de la actual nunca se congela** (se puede ver durante el gesto de volver); se congelan las de dos o más niveles más
abajo, un instante después de perder el foco (`DelayedFreeze`). Ejemplo: Hoy → Registrar → ficha del alimento congela Hoy
(y con él toda la pila de pestañas), no Registrar.

**Qué no se congela nunca.** Las pantallas que siguen trabajando cuando no se ven, con `KEEP_RUNNING` en su `Stack.Screen`:
`routine-run` (descanso entre series), `training-in-progress`, `fasting` (ayuno), `chat` (consulta cada 15 s) y `guide`
(descanso y vibración del reto).

**Riesgo que queda.** Si se abren dos pantallas seguidas en menos de 600 ms, la de más abajo se congela antes de que
`ScreenImage` suelte sus imágenes: esos bitmaps se quedan hasta que vuelva (lo mismo que pasaba sin `ScreenImage`, no peor).
La restauración del respaldo y el visor de PDF no navegan (abren otra app encima), así que no les afecta.

### Cómo medir antes y después (PC)

Dos APK de QA del mismo commit, uno sin la variable y otro con ella. En PowerShell, con las variables de QA de siempre
(`docs/ENCARGO_PC.md`):

```powershell
# «Antes»: sin la variable
Remove-Item Env:EXPO_PUBLIC_FREEZE_ON_BLUR -ErrorAction SilentlyContinue
npx expo run:android --variant release --device

# «Después»: con la variable. Borra antes la caché de Metro: el valor se escribe dentro del paquete al compilar.
Remove-Item -Recurse -Force "$env:TEMP\metro-*" -ErrorAction SilentlyContinue
$env:EXPO_PUBLIC_FREEZE_ON_BLUR = "1"
npx expo run:android --variant release --device
```

Comprueba qué APK está instalado: con la variable, al abrir la app sale una línea en
`adb logcat -s ReactNativeJS` → `[memoria] freezeOnBlur=1`. Sin la variable, no sale nada.

Recorrido (igual en los dos APK, arranque en frío, 15 s de espera entre pasos), anotando `TOTAL PSS` y `TOTAL RSS` con
`adb shell dumpsys meminfo com.marcosfeliz.comefeliz.qa | findstr "TOTAL"`:

1. Inicio, 15 s.
2. Tu día → Hoy → Registrar comida → buscar «arroz» → ficha del alimento (Hoy queda dos niveles abajo).
3. Atrás hasta Hoy.
4. Mapa → Glúteos → ficha de ejercicio → «Añadir a una rutina» (tres niveles).
5. Pulsa Inicio del teléfono, 3 s, y vuelve a medir (con la app tapada).

Además, con el APK «después»:

- **Temporizador:** empieza una rutina, anota una serie para que corra el descanso, abre una ficha de ejercicio desde la
  rutina y otra encima; al volver, el descanso debe seguir la cuenta y vibrar al llegar a 0.
- **Restauración:** Ajustes → guardar respaldo del dispositivo → restaurarlo; el diario debe quedar igual.
- **Estado conservado:** en Registrar, escribe una búsqueda, abre la ficha y otra pantalla encima, vuelve: la búsqueda y el
  desplazamiento siguen.

Resultado en una tabla «antes / después» por paso. Si el PSS no baja de forma clara (más de unos 10 MB en los pasos 2 y 4) o
falla alguna de las tres comprobaciones, se queda apagado.
