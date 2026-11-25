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
| Suplementos (`src/lib/supplements.ts`, `src/data/supplements/`) | 506 implementados; **en construcción hasta 500** con definición, usos, evidencia, precauciones, fuentes oficiales y cantidad de referencia. Marcados `reviewed:false` hasta revisión profesional |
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
