# Guía para que ChatGPT audite Come Feliz (24 de noviembre de 2026)

**Para el dueño:** pásale a ChatGPT solo esta frase: *«Lee `docs/GUIA_AUDITORIA_CHATGPT.md` en el repositorio
`marcosfeliz28/come-feliz`, rama `claude/expo-calorie-counter-app-8ltevm`, y haz lo que dice».* Si no puede leer el
repositorio, copia y pega este archivo completo.

---

## 0. Quién hace qué

- **Claude (sesión madre)** diseña, programa la lógica, los datos y las pruebas, y reparte trabajo a agentes baratos.
- **ChatGPT** hace todo lo visual (pantallas, mapa del cuerpo, atlas 3D, imágenes) y **audita** lo que hizo Claude.
- **Marcos** aprueba textos, técnica de ejercicios y todo lo que se publica. No es médico ni nutricionista.

Esta guía tiene dos partes: **A. auditar** (solo revisar) y **B. imágenes y parte visual** (crear).

## 1. Reglas que no se rompen

1. Marcos nunca se presenta como médico ni nutricionista. Nunca «transformación garantizada», ni promesas de kilos.
2. Sin nombres de clientes. Sin planes de fertilidad ni posparto.
3. Los dibujos de RepDB (`assets/exercises/`) nunca van a una IA y no entran en las versiones de tienda.
4. Suplementos: área propia, neutral, con fuentes oficiales; la proteína whey **nunca se quita**. Cada uno puede traer una
   **cantidad de referencia** siempre con su fuente y el aviso «no es una recomendación para ti».
5. No afirmes haber probado Android, iOS, VoiceOver ni rendimiento si no lo ejecutaste. Una maqueta no es una prueba.
6. Distingue siempre: **implementado** (está en el código y tiene pruebas), **ilustrativo** (maqueta, ejemplo, texto
   provisional) y **sin verificar** (nadie lo ha comprobado en un teléfono).

## 2. Cómo leer el repositorio

| Qué | Dónde |
|---|---|
| Pantallas (expo-router) | `src/app/*.tsx`, pestañas en `src/app/(tabs)/` |
| Lógica y validaciones | `src/lib/*.ts` (pruebas en `src/lib/__tests__/`) |
| Textos ES / EN | `src/i18n/es.ts`, `src/i18n/en.ts` (mismas claves; hay prueba que lo exige) |
| Datos | `src/data/` (ejercicios propios, suplementos por tandas) |
| Interruptores | `src/config.ts` (`FEATURES`) |
| Servidor | `server/` (Cloudflare Worker + D1) — documentado en `docs/API.md` |
| Central de Marcos (PC) | `coach-app/` (Electron) |
| Privacidad | `docs/PRIVACIDAD.md` y la pantalla `src/app/privacy-info.tsx` |
| Esquema general y pendientes | `docs/ESQUEMA_COME_FELIZ.md`, `docs/LEVANTAMIENTO_2026-11-24.md`, `docs/AUDITORIA.md` |

## 3. Estado de las tres áreas (reevaluación de Claude, 24 nov 2026)

### Área 1 · Comida y macros

| Parte | Estado |
|---|---|
| Registro de comidas, búsqueda, porciones, metas de macros, agua, peso, ayuno, recetas, comidas guardadas, escáner, foto con IA, voz | **Implementado** (pruebas unitarias). En teléfono: **sin verificar** |
| Base de alimentos genérica y dominicana (`src/lib/genericFoods.ts`, `base-nutricional/` fuera de la app) | **Implementado**; la **revisión de una nutricionista** está **pendiente** |
| Tu mes, logros sin báscula, hábitos, comparar alimentos, grasa corporal estimada, medidas, compartir menú | **Implementado** |
| Fotos de comida | 21 fotos reales; las demás comidas usan dibujo. Faltan las fotos pedidas en `docs/FOTOS_PARA_CHATGPT_153.md` (**pendiente ChatGPT**) |
| Estilo visual final | **Pendiente ChatGPT** (paquete G3) |

### Área 2 · Cuerpo, ejercicios y suplementos

| Parte | Estado |
|---|---|
| 13 músculos con nombre técnico **y** opción de zonas sencillas (`src/lib/muscles.ts`) | **Implementado** |
| Biblioteca propia de 68 ejercicios (`src/lib/ownExercises.ts`, `src/data/own-exercises.json`) | **Implementado**; pasos solo en español; **Marcos revisa la técnica** |
| Mis rutinas, anotar series, Mis récords, Comparar récords | **Implementado** |
| Atlas 3D que gira (`src/components/Atlas3D.tsx` + `assets/atlas/atlas.html`) | El **contenedor** está implementado (WebView, mensajes, salida al mapa 2D). El **modelo 3D** es **provisional**: espera la entrega G1 de ChatGPT |
| Mapa 2D (`src/components/BodyMap.tsx`) | Formas **provisionales**: espera G2 de ChatGPT |
| Imágenes de los 60 ejercicios nuevos | **Faltan** (ver B2). En tienda no se pueden usar los dibujos de RepDB |
| Suplementos (`src/lib/supplements.ts`, `src/data/supplements/`) | 512 suplementos implementados, con definición, usos, evidencia, precauciones, fuentes oficiales y cantidad de referencia. Marcados `reviewed:false` hasta revisión profesional |
| Imágenes de suplementos | Icono por categoría **implementado**; ilustraciones **faltan** (ver B1) |

### Área 3 · Servicios de Marcos

| Parte | Estado |
|---|---|
| Plan personalizado 4/8/12/16 semanas, «Chequeo directo con Marcos», estados del plan, formulario de salud cifrado | **Implementado**, **apagado** (`plansStore` desactivado; servidor `PLANS_ENABLED=false`) |
| Chat con Marcos (texto y audio de hasta 110 s, cifrado de extremo a extremo) | **Implementado**, **apagado** (`chat`) |
| Central de Marcos: «Planes por hacer», formulario, enviar plan, entregar, no viable | **Implementado** en la Central (PC) |
| Cobros (RevenueCat), tiendas, claves | **Pendiente del dueño** (cuentas y claves) |
| Preguntas finales del formulario | 8 **provisionales**; las 12 de ChatGPT esperan la aprobación de Marcos (quitar duplicados `objetivo` y `dias`) |

## A. Auditoría (solo revisar: sin programar, sin commits, sin publicar)

Para cada punto devuelve **Pasa / Corregir / Sin verificar**, con evidencia (archivo y línea, o captura) y el
**arreglo mínimo**. No inventes pruebas.

1. **Textos**: todo en ES y EN, de tú, sin promesas, sin «médico/nutricionista» atribuido a Marcos, sin marcas.
2. **Suplementos**: abre 20 al azar de `src/data/supplements/*.json`. ¿La fuente es oficial y dice lo que pone la
   entrada? ¿La cantidad de referencia está en la página citada? ¿Los peligrosos dicen «no hay cantidad segura»?
3. **Músculos y ejercicios**: ¿cada músculo encuentra ejercicios coherentes (`exercisesForMuscle`)? ¿Hay técnica
   peligrosa o mal explicada en `own-exercises.json`?
4. **Planes y chat**: ¿los textos dicen exactamente lo que el servicio entrega? ¿Algún botón deja comprar con el
   interruptor apagado? (`plan-eligibility.tsx`)
5. **Privacidad**: compara `privacy-info.tsx` con `docs/PRIVACIDAD.md`. Debe nombrar también: búsqueda de texto en Open
   Food Facts, informes de IA, y que el texto de los avisos del coach pasa por Expo/Apple/Google.
6. **Accesibilidad estática**: botones con `accessibilityLabel`, controles ≥ 44 px, letra ≥ 16 px, nada solo por color.
7. **Lo que no se puede ver sin teléfono** (Safari iPhone, Chrome Android, VoiceOver, rendimiento): márcalo **Sin
   verificar**.

Entrega: un archivo `AUDITORIA_CHATGPT_<fecha>.md` (en una rama `chatgpt/auditoria` o en ZIP).

## B. Imágenes y parte visual (crear)

Estilo común: ilustración limpia, fondo claro `#F7F5F1`, colores de la marca (verde oscuro `#183E33`, verde `#2E6A4F`,
terracota `#B74426`), **sin texto, sin marcas, sin manos, sin personas reales, sin cifras de dosis**. WebP en dos
tamaños: `thumbs/` 384 px y `webp/` 1024 px, cuadradas. Nombre de archivo = el `id`.

### B1. Suplementos (`assets/supplements/`)

1. **Primero 9 por categoría** en `assets/supplements/category/`: `proteinas`, `aminoacidos`, `vitaminas`, `minerales`,
   `acidos_grasos`, `rendimiento`, `plantas`, `probioticos`, `otros`. Con estas, los 500 ya tienen imagen.
2. **Después una por suplemento**: los ids están en `src/data/supplements/batch-*.json` (campo `id`). Muestra el
   ingrediente natural (la planta, el alimento, el polvo en un plato), nunca un frasco con etiqueta.
3. Regístralas en `src/components/supplementImages.ts` (`SUPPLEMENT_CATEGORY_PHOTOS` y `SUPPLEMENT_PHOTOS`), igual que
   `src/components/foodPhotos.ts`. La pantalla ya las muestra cuando existen.

### B2. Ejercicios de la biblioteca propia (`assets/own-exercises/`)

Dos imágenes por ejercicio: `<id>-inicio` y `<id>-final`, figura neutra con el short verde, vista lateral o 3/4. Los 60
ids:

`puente-de-gluteos`, `patada-de-gluteo-en-cuatro`, `paso-lateral-en-semisentadilla`, `puente-con-mancuerna`,
`empuje-de-cadera-con-barra`, `abduccion-en-maquina`, `extension-de-cadera-en-maquina`, `peso-muerto-rumano-en-smith`,
`sentadilla-al-aire`, `zancada-hacia-atras`, `sentadilla-goblet`, `peso-muerto-rumano-con-mancuernas`,
`prensa-de-piernas`, `extension-de-rodilla`, `curl-femoral-sentado`, `sentadilla-con-barra`,
`elevacion-de-talones-de-pie`, `pantorrilla-en-maquina-sentado`, `pantorrilla-en-maquina-de-pie`, `remo-a-una-mano`,
`remo-inclinado-con-mancuernas`, `levantamiento-en-w`, `jalon-al-pecho-en-maquina`, `remo-en-maquina-con-apoyo`,
`remo-con-barra`, `dominada-asistida`, `flexion-inclinada`, `flexion-en-el-piso`, `press-de-pecho-en-el-piso`,
`press-de-pecho-en-maquina`, `press-plano-con-barra`, `apertura-en-maquina`, `elevacion-lateral-con-mancuernas`,
`press-de-hombros-con-mancuernas`, `apertura-posterior-con-mancuernas`, `press-de-hombros-en-maquina`,
`apertura-posterior-en-maquina`, `press-vertical-con-barra`, `curl-con-mancuernas`, `curl-martillo`,
`extension-de-triceps-con-mancuerna`, `curl-con-barra`, `curl-en-maquina`, `extension-de-triceps-en-maquina`,
`press-cerrado-con-barra`, `plancha-en-antebrazos`, `bicho-muerto`, `plancha-lateral-corta`, `toques-de-talon`,
`abdominal-en-maquina`, `rotacion-de-torso-en-maquina`, `elevacion-de-rodillas-en-estacion`, `rodar-barra-desde-rodillas`,
`levantarse-del-piso-sin-salto`, `caminata-con-mancuernas`, `peso-muerto-con-barra`, `remo-en-maquina-de-aire`,
`estiramiento-de-pantorrilla-en-pared`, `estiramiento-de-cadera-arrodillado`, `estiramiento-de-pecho-en-marco`.

Además: **traducir al inglés** `pasos`, `errores`, `facil` y `dificil` de `src/data/own-exercises.json` (hoy solo
español), en campos nuevos `pasos_en`, `errores_en`, `facil_en`, `dificil_en`. Claude los conecta.

### B3. Parte visual pendiente

Sigue `docs/INSTRUCTIVO_CHATGPT_PAQUETE_G.md`: **G1** atlas 3D (solo músculos, los 13 ids, gira, sin red), **G2** mapa 2D,
**G3** estilo de las pantallas. Más las fotos de comida de `docs/FOTOS_PARA_CHATGPT_153.md`.

## Entrega

Rama `chatgpt/visual` (o `chatgpt/auditoria`) creada desde `claude/expo-calorie-counter-app-8ltevm`, commits pequeños,
y un resumen con lo que hiciste y lo que **no** pudiste comprobar. Sin acceso al repositorio: ZIP con las mismas rutas.
No hagas merge, no publiques, no toques cobros ni permisos. Claude revisa y une; Marcos aprueba.

---

## Parte H — Todo el diseño de la app (todas las áreas)

**Decisión del dueño (25 de noviembre de 2026), palabra por palabra:**

> «Todas las imágenes, toda la parte de diseño debe ser hecho por ChatGPT. Todo, absolutamente todo debe ser hecho por ChatGPT, de todas las áreas. Con la misma calidad, en 3D, con efectos y animación.»

Esta parte **amplía** B1, B2 y B3 (no las reemplaza): ahora no es solo el atlas, el mapa y las fotos, sino **todo el
aspecto de la app**, en todas las áreas, con **un mismo estilo 3D**, con efectos y animación y la **misma calidad** en
cada pantalla. Una pantalla vieja y otra nueva no pueden verse de épocas distintas.

### H0. Quién hace qué en lo visual

- **ChatGPT** hace **todas** las imágenes y **todo** el diseño: 3D, efectos, animación, íconos, ilustraciones y el
  aspecto de cada pantalla.
- **Claude (el Cerebro) y sus ayudantes NO hacen imágenes ni diseño visual.** No generan imágenes (nada de Higgsfield,
  Canva ni otras herramientas de IA de imagen) y no deciden cómo se ve algo. Solo **integran** los archivos de
  ChatGPT, los conectan en el código y los **prueban**.
- Las capturas que salgan de las pruebas de Claude son **solo para comprobar** que lo de ChatGPT quedó bien puesto.
  No son diseño ni se entregan como diseño.
- **Marcos y el dueño** aprueban lo que se publica.

### H1. Inventario de pantallas (`src/app/`, 62 archivos)

Todas las pantallas viven en `src/app/`; las 5 pestañas en `src/app/(tabs)/`. Cada pantalla necesita su diseño
final, sus estados vacíos y de carga y sus transiciones.

**1. Inicio / Hoy**

| Archivo | Qué es |
|---|---|
| `(tabs)/_layout.tsx` | La barra de pestañas de abajo (íconos y estado activo) |
| `(tabs)/index.tsx` | «Hoy»: anillos de calorías y macros, comidas del día, agua, atajos |
| `_layout.tsx` | Marco general de la app: cabeceras, fondo y transición entre pantallas |
| `month.tsx` | «Tu mes»: el mes del diario en pocos números |
| `weekly-review.tsx` | Revisión semanal: gasto estimado y propuesta de meta |
| `consistency.tsx` | «Tu constancia»: días registrados e insignias |
| `wins.tsx` | «Logros sin báscula»: lo que cambió y la báscula no ve |
| `habits.tsx` | Hábitos del día con interruptores |
| `share.tsx` | Tarjeta verde para compartir (misma imagen en claro y oscuro) |

**2. Comida y macros**

| Archivo | Qué es |
|---|---|
| `(tabs)/log.tsx` | Diario: lista de lo comido, por comida del día |
| `add.tsx` | Añadir comida: buscar, recientes, atajos |
| `food.tsx` | Ficha de un alimento y elegir la porción |
| `meal.tsx` | Detalle de una comida del día |
| `plate.tsx` | «Arma tu plato»: varios alimentos antes de guardar |
| `custom-food.tsx` | Crear un alimento propio |
| `my-foods.tsx` | Mis alimentos propios |
| `saved-meals.tsx` | Comidas guardadas |
| `save-meal.tsx` | Guardar una comida para repetirla |
| `copy-meal.tsx` | Copiar una comida a otro día |
| `recipe.tsx` | Recetas y sus macros |
| `scan.tsx` | Escáner de código de barras |
| `photo.tsx` | Foto de la comida con IA (con aviso de consentimiento) |
| `pending-photos.tsx` | «Foto ahora, anotar después» |
| `voice.tsx` | Anotar comida hablando |
| `compare.tsx` | Comparar dos alimentos lado a lado |
| `what-to-eat.tsx` | «¿Qué como ahora?»: ideas según lo que queda del día |
| `protein-split.tsx` | Proteína por comida |
| `fasting.tsx` | Ayuno: temporizador de la ventana |

**3. Metas, agua, peso y progreso**

| Archivo | Qué es |
|---|---|
| `(tabs)/progress.tsx` | Pestaña de progreso: gráficas y resúmenes |
| `goals.tsx` | Metas de calorías y macros |
| `weight.tsx` | Registro y tendencia del peso |
| `measurements.tsx` | Medidas del cuerpo y grasa estimada |
| `progress-photos.tsx` | Fotos de progreso (privadas en el teléfono) |
| `checkin.tsx` | Chequeo periódico |
| `reminders.tsx` | Recordatorios (agua, comidas, ayuno) |

(El agua se ve dentro de «Hoy» e «Inicio»; tiene su propio vaso y animación en esa pantalla.)

**4. Ejercicio (Entrenar, rutinas, récords, atlas 3D)**

| Archivo | Qué es |
|---|---|
| `exercises.tsx` | Entrenar: el atlas 3D y el mapa 2D de músculos, y la biblioteca |
| `exercise.tsx` | Ficha de un ejercicio (imágenes inicio y final, pasos, errores) |
| `workout.tsx` | Entrenamiento en curso |
| `workout-exercise.tsx` | Un ejercicio dentro del entrenamiento: anotar series |
| `routines.tsx` | Mis rutinas |
| `routine-edit.tsx` | Crear o editar una rutina |
| `routine-run.tsx` | Hacer una rutina paso a paso |
| `records.tsx` | Mis récords |
| `records-compare.tsx` | Comparar récords |

**5. Retos, planes y coach**

| Archivo | Qué es |
|---|---|
| `(tabs)/coach.tsx` | Pestaña «Retos y planes» / coach |
| `guide.tsx` | Guía de 21 días, día por día |
| `plans.tsx` | Lista de planes y retos |
| `plan-product.tsx` | Qué incluye cada plan antes de pedir nada |
| `plan-eligibility.tsx` | Requisitos para un plan personalizado |
| `intake.tsx` | Formulario de salud, una pregunta por pantalla |
| `my-plan.tsx` | Estado de mi plan |
| `chat.tsx` | Chat con Marcos (texto y audio) |
| `coach-send.tsx` | Enviar un mensaje al coach por WhatsApp, viendo el texto antes |
| `premium.tsx` | Planes Básico, Plus y Coach y qué trae cada uno |
| `redeem.tsx` | «Tengo un código» (códigos de las tiendas) |

**6. Suplementos (lista + detalle + 512 fichas)**

| Archivo | Qué es |
|---|---|
| `supplements.tsx` | Lista de suplementos con búsqueda y categorías |
| `supplement.tsx` | Detalle de uno (sirve para las **512 fichas** de `src/data/supplements/`) |

**7. Ajustes, privacidad y bienvenida**

| Archivo | Qué es |
|---|---|
| `(tabs)/settings.tsx` | Ajustes |
| `profile.tsx` | Perfil: datos del cuerpo y objetivo |
| `privacy-info.tsx` | Información de privacidad |
| `diagnostics.tsx` | Diagnóstico técnico (para el desarrollador; diseño sencillo) |
| `onboarding.tsx` | Bienvenida y primeros pasos |

**8. Fuera de `src/app/` (también son diseño)**

| Qué | Dónde |
|---|---|
| Ícono de la app, ícono adaptable de Android (primer plano, fondo y monocromo), favicon, ícono de notificación | `assets/icon.png`, `assets/android-icon-*.png`, `assets/favicon.png`, `assets/notification-icon.png` |
| Pantalla de arranque (splash) | `assets/splash-icon.png` (y su fondo, en la configuración de la app) |
| Capturas y gráficos de tienda | `assets/store/` (`feature-graphic.png`, `icon-512.png`, `thumbs/`, `webp/`) |
| Imágenes de planes y medallas | `assets/plans/` |
| Fotos de comida | `assets/food-photos/` |
| Atlas 3D | `assets/atlas/atlas.html` |

Total: **62 archivos** en `src/app/` (60 pantallas más los 2 marcos `_layout.tsx`), más los 6 grupos de la
tabla 8.

### H2. Qué debe entregar ChatGPT en cada área

**En todas las áreas, con el mismo nivel de calidad:**

1. **Diseño de las pantallas** en estilo 3D: paleta, tipografía (la app usa DM Serif Display e Inter, en
   `assets/fonts/`), espacios, tarjetas, botones y estados (normal, pulsado, desactivado, error).
2. **Ilustraciones** y objetos 3D de cada área (ver la lista de abajo).
3. **Íconos** en el mismo estilo 3D (los de la barra de pestañas, atajos y categorías), con versión en claro y oscuro.
4. **Estados vacíos** («aún no hay nada»), con ilustración y un texto corto que Claude conecta.
5. **Transiciones y micro-animaciones**: entrar y salir de pantallas, pulsar un botón, completar un anillo, sumar agua,
   marcar un hábito, terminar una serie.
6. **Estados de carga** (esqueletos o animación breve), nunca una pantalla en blanco.
7. **Una versión estática de cada animación** para «reducir movimiento» (H3).

**Por área:**

| Área | Debe entregar ChatGPT |
|---|---|
| Inicio / Hoy | Diseño de «Hoy» y de la barra de pestañas; anillos 3D de calorías y macros con animación al llenarse; vaso de agua 3D que se llena; tarjetas de Tu mes, constancia, logros y hábitos; insignias 3D; tarjeta de compartir (verde, igual en claro y oscuro); vacíos |
| Comida y macros | Diseño del diario, de añadir, de la ficha de alimento y de «Arma tu plato»; plato y cubiertos 3D; ilustraciones de las comidas que aún no tienen foto (las fotos de `docs/FOTOS_PARA_CHATGPT_153.md`); visor del escáner y animaciones de foto y voz (ondas); temporizador de ayuno; vacíos de cada lista |
| Metas, agua, peso, progreso | Diseño de metas, peso, medidas, fotos de progreso y chequeo; gráficas con estilo 3D y animación de entrada; ilustración de meta cumplida; recordatorios; vacíos |
| Ejercicio | Atlas 3D de los 13 músculos (G1) y mapa 2D (G2); las **120 imágenes** de los 60 ejercicios (B2); diseño de Entrenar, rutinas, anotar series y récords; medalla 3D de récord nuevo; animación al terminar una serie y al terminar el entrenamiento; vacíos |
| Retos y planes / coach | Diseño de la guía de 21 días, planes, formulario de salud, chat y «Tengo un código»; objetos 3D de los retos y las medallas (`assets/plans/`); animación de «día hecho»; vacíos |
| Suplementos | Diseño de la lista y del detalle; los 9 íconos 3D de categoría y una ilustración por suplemento (B1: 512 entradas, solo ingredientes naturales, sin frascos ni marcas); vacío de búsqueda sin resultados |
| Ajustes, privacidad, bienvenida | Diseño de ajustes, perfil y privacidad; bienvenida con los íconos 3D que giran (`docs/ICONOS_3D_PARA_CHATGPT.md`); animación de bienvenida |
| Íconos de la app | Ícono principal, ícono adaptable de Android (primer plano, fondo y monocromo), favicon e ícono de notificación (silueta de un solo color) |
| Splash | Pantalla de arranque con animación breve y su versión estática |
| Capturas de tienda | Capturas de pantalla y gráfico destacado para las tiendas, con texto añadido por Claude o Marcos, no dibujado en la imagen (ver H3), y solo con el diseño final aprobado |

### H3. Reglas técnicas para que funcione dentro de la app

**Lo que la app ya usa** (revisado en `package.json`): `react-native-reanimated` (animaciones en código),
`react-native-svg` (vectores), `expo-video` (video), `react-native-webview` (el atlas 3D), `expo-asset` y `expo-font`.
Las imágenes se cargan con `require()` y el componente de imagen de React Native. `src/lib/motion.ts` ya detecta
«reducir movimiento».

**Formatos permitidos (no necesitan permiso):**

| Qué | Formato |
|---|---|
| Ilustraciones, fotos, objetos 3D renderizados | **WebP** (o PNG si necesita transparencia exacta); tres tamaños **@1x, @2x, @3x** para lo que sea de tamaño fijo, o el par `thumbs/` 384 px y `webp/` 1024 px como en B1/B2 |
| Íconos y formas planas | **SVG** limpio (sin texto, sin fuentes incrustadas, sin filtros pesados) además del PNG @1x/@2x/@3x |
| Animaciones cortas (menos de 6 s, en bucle o una vez) | **Video MP4 (H.264) sin audio**, con una **imagen fija** de la misma animación; o una **secuencia de imágenes WebP** si es muy corta (menos de 30 cuadros) |
| Modelos 3D | **GLB** (un solo archivo, texturas incluidas o en WebP), cargado dentro de `assets/atlas/atlas.html` en la WebView, **sin red** |
| Íconos de la app y de notificación | PNG con las medidas que ya tienen los archivos de `assets/` (ver cada uno) |

**Formatos que necesitan permiso del lead (Claude):** **Lottie JSON** (haría falta añadir `lottie-react-native` a
`package.json`), Rive, Skia, `expo-image`, `expo-gl`/`three` nativos o cualquier otra dependencia. Si ChatGPT cree que
hace falta, **que lo diga y espere la aprobación**; mientras tanto entrega la animación en MP4 o WebP. Nada de tocar
`package.json`.

**Dónde poner los archivos** (consistente con B1/B2/G; Claude los conecta en el código):

| Qué | Carpeta y nombre |
|---|---|
| Suplementos | `assets/supplements/` (ver B1): `category/<categoria>.webp`, `thumbs/<id>.webp`, `webp/<id>.webp` |
| Ejercicios | `assets/own-exercises/<id>-inicio` y `<id>-final` (ver B2) |
| Comida | `assets/food-photos/thumbs/` y `webp/` (nombre en minúsculas) |
| Planes y medallas | `assets/plans/<nombre>.webp` |
| Atlas 3D | `assets/atlas/` (el `atlas.html` y el `.glb`) |
| Ilustraciones de pantallas | `assets/ui/<area>/<nombre>.webp`, con `<area>` = `hoy`, `comida`, `progreso`, `ejercicio`, `retos`, `suplementos`, `ajustes` |
| Íconos 3D | `assets/ui/iconos/<nombre>.webp` y `<nombre>.svg` (más `-dark` para el modo oscuro si cambia) |
| Estados vacíos | `assets/ui/vacios/<pantalla>.webp` |
| Animaciones | `assets/ui/anim/<nombre>.mp4` y `<nombre>-fija.webp` (la versión estática) |
| Splash y app | `assets/` (donde ya están) |
| Tienda | `assets/store/` |

Nombres: minúsculas, sin acentos ni espacios, con guiones (`anillo-calorias.webp`). Si hay modo oscuro:
`<nombre>.webp` y `<nombre>-dark.webp`. Cada entrega lleva una lista `assets/ui/LISTA.md` con: archivo, pantalla donde
va, tamaño en píxeles y peso.

**Reglas que el diseño debe cumplir:**

1. **Modo claro y oscuro.** Cada pantalla y cada imagen que dependa del fondo se ve bien en los dos. Las
   ilustraciones con fondo propio traen su versión `-dark`, o usan fondo transparente.
2. **«Reducir movimiento».** Toda animación tiene una **versión estática** (la imagen fija) y no hay nada que
   parpadee, tiemble o se mueva sin que la persona lo pida. La app ya lee la preferencia del sistema; ChatGPT solo
   entrega las dos versiones y Claude elige cuál mostrar.
3. **Contraste del texto:** al menos **4.5:1** el texto normal y **3:1** el grande o los controles; letra de **16 px
   o más**; controles de **44 px o más**; nada que dependa solo del color. Un efecto 3D, un brillo o una sombra
   **nunca** quedan debajo del texto de modo que lo hagan difícil de leer.
4. **El texto es texto de verdad.** **Nunca** pongas palabras ni números dentro de una imagen: los textos viven en
   `src/i18n/es.ts` y `src/i18n/en.ts` (traducción y lectores de pantalla). La imagen deja el espacio y Claude
   pone el texto encima. Si la imagen es solo adorno, no lleva descripción; si dice algo, Claude le pone la
   `accessibilityLabel`.
5. **Rendimiento.** Pensado para teléfonos modestos. Límites por archivo (propuesta inicial del equipo, no una medida; si un diseño necesita más, avisa y se ajusta):
   - ilustración o ícono: **150 KB** como máximo (miniaturas: **40 KB**);
   - imagen de pantalla completa: **300 KB**;
   - animación en MP4: **1 MB** y **6 s**; secuencia de WebP: **500 KB** en total;
   - modelo GLB: **3 MB** (el atlas) y **1 MB** cualquier otro; texturas de **1024 px** como máximo;
   - todo lo nuevo de esta Parte H junto, **menos de 25 MB** extra en la app (si hace falta más, avisa y se hablará).
   - Animaciones a **30 cuadros por segundo**, una a la vez por pantalla, sin efectos que dependan de la red.
6. **Funciona sin internet.** Nada de cargar imágenes, fuentes ni modelos de una dirección web.
7. **Misma calidad en todas las áreas:** misma dirección de luz, mismo material, mismas sombras y mismo ángulo de
   cámara en todos los objetos 3D. Primero crea una **hoja de estilo** (paleta, luz, materiales, ejemplos de botón,
   tarjeta, ícono y objeto) y pásala a Claude para que Marcos la apruebe **antes** de hacer el resto.

### H4. Reglas de marca (iguales a las de arriba; valen para todo lo visual)

- **Sin nombres de marcas** (ni logos, ni envases, ni frascos con etiqueta, ni productos reconocibles).
- **Sin nombres de clientes.**
- **Sin los dibujos de RepDB** (`assets/exercises/`): nunca como referencia ni entrada para una IA, y no entran en
  las versiones de tienda.
- **Sin el rostro ni el cuerpo de una persona real** sin permiso por escrito. Figura neutra, sin rasgos.
- **Nada de «garantizado»**: ni en imágenes, ni en capturas ni en textos de tienda.
- **Nada de «antes y después» del cuerpo**, ni promesas de kilos, de músculo o de resultados.
- **Nada de fertilidad ni de posparto.**
- Marcos **no** es médico ni nutricionista; ninguna imagen lo sugiere (sin batas, estetoscopios ni «dietista»).
- Suplementos: sin cifras de dosis dibujadas, sin promesas; la proteína whey **nunca se quita**.
- Las imágenes **no llevan texto** (ver H3, punto 4).

### H5. Orden de trabajo

1. **H-0 · Hoja de estilo** (paleta, luz, materiales, tipografía, ejemplos de botón, tarjeta, ícono, objeto 3D,
   animación). Se entrega **primero** y Marcos la aprueba. Nada más empieza sin ella.
2. **H-1 · Íconos y app:** íconos 3D, ícono de la app, splash, barra de pestañas, ícono de notificación.
3. **H-2 · Inicio / Hoy** y bienvenida (es lo primero que se ve).
4. **H-3 · Comida y macros** (fotos pendientes incluidas).
5. **H-4 · Ejercicio:** atlas 3D (G1), mapa 2D (G2) y las 120 imágenes (B2).
6. **H-5 · Metas, agua, peso y progreso.**
7. **H-6 · Retos, planes y coach.**
8. **H-7 · Suplementos:** 9 de categoría primero, luego las 512 (B1).
9. **H-8 · Ajustes, privacidad y diagnóstico.**
10. **H-9 · Capturas y gráficos de tienda** (al final, con el diseño ya aprobado).

Cada paso es una entrega aparte, con commits pequeños. Cuando termina uno, avisa y espera el visto bueno antes de
seguir con el siguiente si algo cambió en la hoja de estilo.

### H6. Cómo se entrega y quién integra

- ChatGPT trabaja en la rama **`chatgpt/visual`**, creada desde `claude/expo-calorie-counter-app-8ltevm`. Solo toca
  `assets/` y los documentos de diseño; **no** edita `src/`, `package.json`, `server/` ni `coach-app/`.
- Sin acceso al repositorio: un **ZIP** con las mismas rutas.
- **Claude (el lead) integra y prueba:** conecta los archivos en el código (como `foodPhotos.ts` y
  `supplementImages.ts`), aplica el diseño a las pantallas, escoge la versión estática con «reducir movimiento»,
  corre las pruebas y revisa el resultado en pantalla. Si algo no funciona, Claude lo devuelve a ChatGPT con el
  error concreto.
- ChatGPT dice con claridad qué **no pudo comprobar** (por ejemplo cómo se ve en un teléfono real).
- No merges, no publicar, no tocar cobros ni permisos. Marcos y el dueño aprueban.
- **Claude y sus ayudantes no hacen imágenes ni diseño visual.** Las capturas de las pruebas son solo para
  comprobar.
