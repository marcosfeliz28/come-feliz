# Memoria en Android (A1 de los encargos QA 39 y 41)

**Problema.** En el ZTE Z2473 (4 GB) Android cierra la app por falta de memoria (`LOW_MEMORY`, RSS 550 MB) cuando se abre
otra app encima: el visor de PDF de Drive, el selector de archivos de la restauración o Maestro. Base del encargo 38: PSS
176 → 287 MB y RSS 284 → 399 MB en tres pantallas, sin bajar.

**Estado: reducido, no comprobado en el teléfono.** Hay que repetir `dumpsys meminfo` (mismo recorrido del encargo 38 y,
después, el PDF y el selector de archivos) antes de darlo por resuelto. Las cifras de abajo son estimaciones.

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

## Pendiente (código nativo, no se puede compilar en este entorno)

1. **Vaciar la caché de Fresco en `onTrimMemory`.** Al pasar a segundo plano (`TRIM_MEMORY_UI_HIDDEN` o un nivel mayor)
   y en `onLowMemory`, llamar a `Fresco.getImagePipeline().clearMemoryCaches()`. Se hace con un módulo local de Expo cuyo
   `ApplicationLifecycleListener.onCreate` registre un `ComponentCallbacks2`. Es lo que de verdad libera memoria antes del
   visor de PDF y del selector de archivos (punto 7 del encargo 41): desde JS no hay forma de vaciar la caché de Fresco.
2. Como alternativa, valorar `expo-image` (caché con `memory` / `disk` y `allowDownscaling`). Es una dependencia nueva y
   habría que añadirla con `npx expo install`.

## Videos que se añaden al APK (QA 41)

La QA y la tienda llevan ahora los videos propios: 43 clips (10,2 MiB) más sus pósteres (1,9 MiB) y miniaturas (0,5 MiB),
unos **+12,6 MiB**. Solo la QA lleva además los 50 clips de los presentadores de «Retos y planes» (26,9 MiB más 1,5 MiB de
pósteres, unos **+28 MiB**): siguen fuera de la tienda mientras falte el consentimiento escrito de la presentadora. Los
videos no ocupan memoria hasta que se reproducen: el reproductor se crea solo para la demo activa.

## Cómo medir

```bash
adb shell dumpsys meminfo com.marcosfeliz.comefeliz.qa | head -40   # PSS/RSS y «Graphics»
```

Mide en reposo en Inicio, tras Hoy, tras Registrar «arroz» y tras el Mapa corporal → Pectoral. Luego abre el PDF de prueba
y vuelve atrás: la app debe seguir viva.
