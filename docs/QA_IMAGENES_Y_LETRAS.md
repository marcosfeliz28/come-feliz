# QA de imágenes y tamaños de letra: Come Feliz, candidata 25

- Dispositivo: ZTE Z2473, Android 15, 720×1600, densidad 320 (2x), letra del sistema 1.0.
- App: `com.marcosfeliz.comefeliz.qa`, en tema Claro y letra Normal (en Ajustes).
- Código: `C:\Users\marco\cf-noche\cand25`. No se cambió nada del código.
- Capturas en `capturas/`, en JPG de 540 px de ancho y calidad 65.

Método:
1. Listé las 6 746 imágenes de `assets/`. De ellas, 2 554 se cargan con `require(` en `src/`; el resto son renders de QA y propuestas sin usar.
2. Hice hojas de contacto de las imágenes que se usan.
3. Medí la resolución y el peso de cada una.
4. Recorrí unas 40 pantallas en el teléfono.

Regla de tamaño: a 2x, una imagen que se muestra a N dp necesita 2N px para verse nítida.

---

## a) Imágenes a rehacer (de más visible a menos visible)

**Estilo común para todos los prompts:**
- Fotografía de producto fotorrealista, objeto real y luz natural cálida de ventana desde la izquierda.
- Sombra suave de contacto.
- Paleta de marca: verde bosque `#1F4D3A`, terracota `#B8452A`, crema `#F6F1E7` y arena o madera clara.
- Sin texto, sin logos y sin marcas comerciales.
- Exportar a 1024 px como maestro. Las variantes de uso deben medir al menos el doble del tamaño en dp.
- Si salen personas, deben ser adultos atléticos sin sobrepeso. El hombre se parece al coach: piel morena, barba corta, camiseta verde bosque.

| # | Pantalla (captura) | Archivo o ruta en el código | Resolución actual | Problema | Imagen realista que la reemplazaría (prompt) |
|---|---|---|---|---|---|
| 1 | Menú inicial «¿Qué quieres hacer?»: Registrar comida, Entrenar, Macros, Planes, Coach, Progreso y Ajustes (`38-bienvenida.jpg`) | `src/app/index.tsx:22-24` y la lista «Más opciones» (Ionicons `restaurant-outline`, `barbell-outline`, `calculator-outline`, etc.); logo de hoja plana en la cabecera | Vector de líneas, sin bitmap | Iconos de línea planos dentro de círculos. Es lo primero que se ve y choca con los objetos 3D realistas del resto de la app | 7 objetos reales recortados sobre fondo transparente (círculo crema): **Registrar comida**: plato de cerámica crema con tenedor de mango verde, vista 3/4. **Entrenar**: mancuerna hexagonal verde bosque sobre tapete arena. **Macros**: calculadora vintage crema con botones terracota junto a una libreta. **Planes**: portapapeles de madera con hoja crema y pinza de latón. **Coach**: silbato metálico con cordón verde. **Progreso**: cinta métrica enrollada terracota y crema. **Ajustes**: engranaje de latón con centro verde. Mismo ángulo, luz y sombra en los 7. Exportar en 168 y 336 px |
| 2 | Detalle de ejercicio: póster del video «Ver la demostración» (`37-ejercicio-flexiones.jpg`, `37-ejercicio-flexiones-2.jpg`) | `assets/come-feliz/exercises/posters/*.jpg` (58 en uso), `assets/own-exercises/posters/*.jpg` (33) y `assets/own-exercises/video-thumbs/*.webp` (55). Mapeo en `src/data/exerciseMediaBundled.ts`, `src/data/ownVideoMedia.ts` y `src/data/videoThumbs.ts` | 960×540 y 1280×720 (posters); 336×336 (miniaturas) | Render 3D tipo videojuego, con un personaje en malla morada y rosa sobre azul marino. No es foto y se sale de la paleta. Al lado, las fotos «Inicio/Final» sí son reales, así que se nota el salto | Foto real 16:9 de un hombre atlético (piel morena, barba corta, camiseta verde bosque y short negro, tenis blancos) haciendo el ejercicio en la posición clave. Estudio con pared de yeso arena y piso de cemento pulido claro, luz suave lateral y cuerpo completo centrado. Debe coincidir con el estilo de las fotos «Inicio/Final» de `higgsfield-selection`. La versión de mujer: atlética, con top verde bosque y leggings negros. Prioridad: flexiones, sentadilla, plancha, zancada, puente de glúteos |
| 3 | Planes: fila «Plan Glúteos» (`08-plans.jpg`) | `assets/plans/servicios-v3/runtime/gluteos.png` (en `src/components/approvedObjects.ts:174`) | 56×56 | Insignia de shorts con aspecto de caricatura de arcilla. 56 px para unos 48 dp, así que se ve borrosa | Shorts deportivos reales verde bosque con cordón terracota, doblados sobre tela de lino crema, vista cenital 3/4 y luz suave. Recortado, maestro de 1024 px y variantes de 112 y 168 px |
| 4 | Planes: filas «Solo rutina» y «Solo dieta» (`08-plans.jpg`) | `src/app/(tabs)/plans.tsx:113-114` (`icon="planes"`, un glifo de línea terracota) | Vector | Es el único glifo plano en una lista donde las demás filas tienen objetos realistas | **Solo rutina**: libreta de tapa verde con una mancuerna pequeña encima. **Solo dieta**: plato crema con arroz, habichuelas y pollo junto a una libreta abierta. Mismo marco redondeado que el trofeo y el portapapeles |
| 5 | Planes: «Reto de 28 días» y «Plan personalizado» (`08-plans.jpg`) | `assets/plans/servicios-v3/runtime/trofeo.png` y `checklist.png` | 56×56 | Se ven a unos 52 dp, que pide 104 px. Pierden detalle y el trofeo parece de plástico | Copa trofeo de latón envejecido con lazo terracota sobre base de madera, y portapapeles de madera con lista marcada en terracota. Foto de producto con fondo transparente, en 112 y 168 px |
| 6 | Tu constancia: banner verde «Tu primer registro puede empezar hoy» (`16-consistency.jpg`) | `src/components/LeafArt.tsx`, usado en `src/app/consistency.tsx:117` | SVG de líneas | Hojas dibujadas con trazo plano, tipo clipart | Rama real de hojas verdes (albahaca o laurel) con luz rasante, recortada y semitransparente sobre el verde bosque. O una plántula en maceta de barro terracota. 368×496 px |
| 7 | Estados vacíos: «Tu mes», «Historial de entrenamiento», «Mis rutinas», Peso y otros (`25-month.jpg`, `27-records.jpg`, `31-routines.jpg`) | `EmptyState icon=` sin `object=` en `src/app/month.tsx:103`, `records.tsx:395` y `453`, `routines.tsx`, `routine-edit.tsx`, `routine-run.tsx`, `weight.tsx`, `workout-exercise.tsx`, `workout.tsx`, `what-to-eat.tsx` | Vector (Ionicons) | Glifo de calendario o lista en un círculo gris. Otras pantallas vacías ya usan objetos reales («Comidas guardadas» con su táper), así que no hay coherencia | **Calendario**: calendario de escritorio crema con anillas verdes y un día marcado en terracota. **Lista o rutinas**: libreta abierta con casillas y un lápiz verde. **Cuerpo**: cinta métrica sobre lino. **Peso**: báscula de baño crema. **Búsqueda**: lupa de latón sobre un plato. Ya existen objetos parecidos en `assets/ui/higgsfield-tanda3-2026-11-29/` (`calendario`, `libreta-casillas`, `bascula`, `lupa-plato`), pero en 168 px. Sirve reutilizarlos si se regeneran en 336 px |
| 8 | Respaldo y privacidad (Ajustes, sección de datos) | `assets/ui/higgsfield-objetos-2026-11-29/respaldo-subir-168.webp`, `respaldo-bajar-168.webp`, `privacidad-168.webp`, `opciones-avanzadas-168.webp` y `aviso-salud-168.webp` | 168×168, 2-5 KB | Estilo «juguete de arcilla»: nubes con flecha, candado de plástico, cruz. Pesan muy poco porque tienen poco detalle | **Subir**: disco duro externo verde con cable USB sobre madera. **Bajar**: caja de archivo de cartón crema con carpeta. **Privacidad**: candado de latón real con llave. **Opciones avanzadas**: consola de faders de madera con perillas terracota. **Aviso de salud**: botiquín de lino crema con cruz terracota bordada |
| 9 | Diagnóstico y semáforo (Macros avanzada, Hoy) | `assets/ui/paquete-unico-2026-11-30/A-C/A2-semaforo/*-168.webp`, `A3-diagnostico/*-168.webp` y `contraste-v2/*.png` (44-56 px) | 168×168, y 44×44 a 56×56 | Semáforo y caja con check de plástico con aspecto de juguete. Las variantes de 44 y 56 px son muy pequeñas para 2x | **Semáforo**: semáforo de calle en miniatura, metálico verde oscuro, con luces encendidas de verdad. **Diagnóstico**: estetoscopio sobre una libreta crema. Mínimo 112 px por variante |
| 10 | Más o Premium: «30 fotos con IA» (`17-premium.jpg`) | `src/app/premium.tsx` (glifo de imagen terracota) | Vector | Es el único glifo plano de la tarjeta, al lado de la foto real de la libreta verde | Cámara instantánea crema con una foto de un plato saliendo, igual que `camara-instantanea-168`, pero en 336 px |
| 11 | Entrenar: los 9 botones del menú (Rutinas, Explorar, Mapa corporal, etc.) (`03-training.jpg`) | `src/app/(tabs)/training.tsx` (Ionicons de línea) | Vector | Glifos planos. Prioridad baja porque son botones de navegación, pero no siguen el estilo de los objetos 3D de la barra inferior | Si se cambian: mancuerna, mapa anatómico enrollado, cuaderno con lápiz, trofeo de latón, calendario, cinta métrica, caja de herramientas de madera. Todos en 96 px y fondo transparente |
| 12 | No se vio en el recorrido: miniaturas propias de ejercicio cuando falta foto (respaldo de «Inicio/Final») | `assets/own-exercises/thumbs/*.webp` (120 de 131 son planas) vía `src/data/ownExerciseStills.ts` y `espaldaV21Thumbs.ts` | 384×384 | Maniquí gris sin cara y fondo crema plano, tipo diagrama | La misma foto real que en el punto 2, en la posición de inicio y de final, cuadrada a 384 y 768 px |
| 13 | No se ve en la candidata 25: la biblioteca RepDB dice «no disponible en esta versión» (`04-exercises.jpg`) | `assets/exercises/*.webp` (unos 1 000 de 1 082 son dibujos planos: hombre con camiseta azul sobre celeste) y `assets/exercises/muscles/*.webp` (27). Usados en `src/data/exerciseImages.ts` y en `src/app/exercise.tsx:144` (a 88 dp) | 512×512 (ejercicios) y **128×128** (músculos, mostrados a 88 dp, que piden 176 px) | Clipart vectorial, colores fuera de marca. Los músculos son siluetas grises con mancha naranja y pixelan al ampliarse | Solo si se activa la biblioteca. Para los músculos: lámina anatómica realista con el músculo resaltado en terracota y el resto en tono hueso o crema, igual que `assets/ui/fotos/*-anatomia-512.webp` (que ya se ven bien), a 256 px como mínimo |

**Total a rehacer: 13 grupos.**
- Por archivos sueltos: unos 300 assets visibles (el grupo 2 suma 146; los grupos 3, 5, 8 y 9 suman unos 20) más 7 grupos de iconos dibujados en código.
- Los grupos 12 y 13 suman unos 1 150 archivos que hoy no se ven.

---

## b) Imágenes que ya se ven bien (no tocar)

- **Fotos de Hoy:**
  - La cabecera (plato de pollo, arroz y aguacate) y la tarjeta «Movimiento en tu rutina».
  - La zapatilla con mancuerna y el vaso de agua (`assets/water/vaso-agua.webp`).
  - La tarjeta de «Bacalao guisado» (`01-hoy*.jpg`).
- **Iconos de comidas en Hoy y en Recordatorios:** taza, plato de almuerzo, campana de cena y manzana (`assets/icons/comidas`, `higgsfield-tanda3`). En el teléfono se ven nítidos.
- **Barra inferior** (`assets/icons/tabs/*.webp`, 192 px): calendario, mancuerna, plato, portapapeles y silbato. Se ven bien. El engranaje y el calendario tienen un toque de arcilla, pero son aceptables.
- **Registrar:** escáner, cámara y micrófono (`higgsfield-fotos-2026-11-29/registrar`), la lupa y la libreta (`02-log.jpg`, `34-buscar-pollo.jpg`).
- **Fotos de alimentos** (`assets/food-photos/*`, 384 y 1024 px) en la búsqueda y en «¿Qué como ahora?». Son realistas.
- **Logros sin báscula** (`assets/wins/*.webp`, 512 px), con un hombre atlético (`15-wins.jpg`).
- **Coach:** retrato de los dos coaches (`assets/ui/coach-retrato/*`) y las fotos de `assets/ui/fotos/*` (carrera, consulta, láminas de anatomía realistas).
- **Mapa corporal:** atlas anatómico realista (`assets/own-exercises/body-map-21/*`, 1440×2560).
- **Explorar ejercicios** y fotos «Inicio/Final» (`assets/exercises/higgsfield-selection/*`, `sw15-approved`, `dot-2026-12`) (`41-explorar.jpg`).
- **Ajustes:** foto de cabecera y objetos de fila (credencial, escudo con llave, reloj de arena, lámpara, estrella, botella, diana con manzana).
- **Objetos de Hoy vacíos** (`F-objetos`, `hoy-vacios-objetos`), la tabla de ingredientes de «Crear receta» y el táper de «Comidas guardadas».
- **Suplementos por categoría** (`assets/supplements/category/*`). Se ven bien, pero **ojo**: llevan etiquetas de marcas reales (NOW, Klean, Thorne, Optimum Nutrition). Conviene revisar el uso de esas marcas.

---

## c) Tamaños de letra: propuesta (unos 12 % menos, sin bajar de 12 en el cuerpo)

**Dónde se definen los tamaños:**
- Todos los textos salen de la tabla de roles `TYPE_ROLES` en `src/theme/index.ts:521-547`. `font.*` y `edType()` son alias de esos roles.
- Basta con cambiar la tabla y los «floor» para que el cambio llegue a toda la app.
- El multiplicador del teléfono se suma por encima (`src/components/typography.tsx:16-17`).

**Roles más usados** (veces que aparecen en `src/`):

| Rol | Veces |
|---|---|
| body (`type.body`, `font.body`, `edType('body')`) | 253 |
| bodyStrong | 77 |
| bodySmall (`font.small`) | 100 |
| caption (`font.meta`) | 106 |
| subtitle (`font.large`) | 56 |
| label | 56 |
| h1 (`edType('screenTitle')`) | 13 |
| title (`edType('cardTitle')`, `font.title`) | 32 |

| Token o estilo | archivo:línea | Actual (size/line) | Propuesto (size/line) | Nota |
|---|---|---|---|---|
| `display` | src/theme/index.ts:524 | 42/44 | **36/38** | Números grandes de héroe |
| `h1` (título de pantalla) | src/theme/index.ts:525 | 35/38 | **30/33** | «Registrar comida», «Retos y planes», «Ajustes». Es lo que más se ve grande |
| `h2` | src/theme/index.ts:526 | 24/28 | **21/25** | Títulos de sección con serifa («Tu día en detalle») |
| `title` (título de tarjeta) | src/theme/index.ts:527 | 20/25 | **18/23** | «Tu día, de un vistazo», «Agua», «Nutrición» |
| `subtitle` (floor 14) | src/theme/index.ts:528 | 16/22 | **14/20** (floor 13) | |
| `heading` (floor 14) | src/theme/index.ts:530 | 16/22 | **14/20** (floor 13) | «Perfil», «Apariencia», «Filtrar por disciplina» |
| `subheading` (floor 14) | src/theme/index.ts:536 | 15/20 | **14/19** (floor 13) | Sigue por encima del cuerpo |
| `body` (floor 13) | src/theme/index.ts:537 | 14/20 | **13/19** (floor 12) | Texto corrido; no baja de 12 |
| `bodyStrong` (floor 13) | src/theme/index.ts:538 | 14/20 | **13/19** (floor 12) | |
| `bodySmall` (floor 12) | src/theme/index.ts:539 | 13/18 | **12/17** (floor 12) | Mínimo de accesibilidad |
| `label` (floor 12) | src/theme/index.ts:540 | 13/18 | **12/17** (floor 12) | |
| `caption` | src/theme/index.ts:541 | 12/16 | **12/16 (sin cambio)** | Ya está en el mínimo |
| `overline` | src/theme/index.ts:542 | 12/16 | **12/16 (sin cambio)** | Va en mayúsculas y ya está en el mínimo |
| `button` (floor 13) | src/theme/index.ts:543 | 14/20 | **13/19** (floor 12) | |
| `numLg` | src/theme/index.ts:544 | 29/34 | **25/30** | «174.6 lb» en Progreso |
| `numMd` | src/theme/index.ts:545 | 20/24 | **18/22** | |
| `numSm` (floor 13) | src/theme/index.ts:546 | 14/18 | **13/17** (floor 12) | «2,200 kcal» |
| `WIDE_ROLES.h1` y `display` | src/theme/index.ts:551-552 | 42/44 y 50/52 | 37/39 y 44/46 | Solo tableta y web |
| `BRAND_NORMAL` («COME FELIZ») | src/theme/index.ts:448 | 22 | **19** | Logo de la cabecera |
| `ED_TYPE.tab` (barra inferior) | src/theme/index.ts:426 y 395 | 16 | **16 (sin cambio)** | El dueño pidió no tocar la barra. Opcional: 15 |
| Tope de letra del teléfono, texto normal | src/components/typography.tsx:16 | 1.5 | **1.3** | Con la letra del sistema en grande, todo se dispara; esto lo frena |
| Tope de letra del teléfono, texto grande | src/components/typography.tsx:17 | 1.25 | **1.15** | |
| Chevron «›» suelto | src/components/BackPhotoRow.tsx:66 | 25/28 | 22/25 | |
| Chevron del chat | src/components/chatView.tsx:251 | 26/28 | 23/25 | |
| Rombo «◇» | src/components/macros/MacrosAdvanced.tsx:75 | 24 | 21 | |
| Chevron de suplementos | src/components/supplementsEditorial.tsx:231 | 24/28 | 21/25 | |
| Tarjeta para compartir | src/app/share.tsx:139-164 | 13-32 × s | **Sin cambio** | Es una imagen exportada, no texto de la interfaz |

**Notas:**
- `TEXT_SCALES` (`src/theme/index.ts:389`, con Pequeña 0.93, Normal 1, Grande 1.2 y Muy grande 1.35) puede quedarse igual. Como multiplica los roles nuevos, «Pequeña» quedaría en 12 gracias a los floor.
- **Pantallas afectadas: todas**, porque todas leen la misma tabla de roles. Donde más se nota:
  - Títulos h1: Registrar comida, Entrenar, Progreso, Retos y planes, Coach, Ajustes, Crear alimento y receta, Medidas, Metas, Ayuno, Hábitos, Tu mes, Revisión semanal, Macros («Una guía clara, a tu ritmo» ocupa 2 líneas y pasaría a 1-2).
  - Tarjetas de Hoy (title, numSm), Progreso (numLg) y Planes (subtitle y body en filas de 4-5 líneas que bajarían a 3-4).
  - Ajustes (heading y segmentados).
- **Hay que revisar después del cambio:**
  - Pruebas con tamaños fijos: `src/components/__tests__/typographyCap.test.ts`, más las que comprueban 13/14/17/19 citadas en el comentario de `TEXT_SCALES`.
  - El comentario de la línea 386 («Body text after rounding: 13 / 14 / 17 / 19») queda desactualizado. Con la propuesta pasaría a 12 / 13 / 16 / 18.
  - El documento `docs/LEVANTAMIENTO-TIPOGRAFIA.md`.

---

## Capturas

`capturas/`:
- 01-hoy*, 02-log, 03-training, 04-exercises, 05-workout-map, 07-progress, 08-plans, 09-coach
- 10-ajustes*, 13-custom-food, 14-recipe, 15-wins, 16-consistency, 17-premium, 19-supplements
- 20-fasting, 21-habits, 22-measurements, 23-goals, 24-what-to-eat, 25-month, 26-weekly-review, 27-records, 28-guide, 29-my-supplements
- 30-saved-meals, 31-routines, 32-reminders, 34-buscar-pollo, 35-mapa-zonas, 36-zona-pectoral, 37-ejercicio-flexiones*, 38-bienvenida, 39-plan-producto, 40-macros, 41-explorar

Detalles:
- `06-workout-library` repite el mapa corporal: el enlace no lleva a la biblioteca.
- `10-settings` es Ajustes a media página.
- Se quitaron las capturas de Perfil por los datos del formulario.

Al terminar, el teléfono quedó en Hoy de la app QA, con tema Claro, letra Normal y escala del sistema 1.0.
