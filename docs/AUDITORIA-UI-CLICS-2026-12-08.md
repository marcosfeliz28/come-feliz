# Auditoría de clics y diseño · 8-dic-2026

**Qué es:** levantamiento de cada toque de la app (adónde lleva) y de la calidad y coherencia del diseño. Parte de las capturas de Marcos en el ZTE (`docs/capturas-marcos-2026-12-08/`, 01–13) y del código. **No cambia código de la app.**

**Código auditado:** commit `f27286ed` (rama de código, no es antecesor de esta rama de documentos). Las líneas `archivo:línea` son de ese commit.

**Decisiones fijas respetadas:** la barra inferior «5 + Más» no se toca; la tipografía usa los roles `type.*` (`src/theme`); ningún resultado se da por asegurado.

**Cómo se contó:** búsquedas en el código (`grep`) sobre `src/app` y `src/components`, sin pruebas. Son lugares del código, no toques medidos en el teléfono. Los P0 serían candidatos de análisis estático: **no se encontró ninguno**.

---

## 0. Matriz de versiones (decide adónde lleva cada clic)

Según `eas.json` y `src/config.ts`:

| Interruptor | QA (ZTE) | Tienda |
|---|---|---|
| `plansPreview` (vista previa de planes) | **sí** (por `PREVIEW_CONTENT=1`) | no |
| `codeRedemption` | sí | no |
| `chat` | no | no |
| `plansStore` (comprar) | no | no |
| `atlas3d` | no | no |
| `API_URL` (servidor) | **vacío** | sí |
| RepDB (biblioteca externa) | no | no |

---

## 1. Resumen en cifras

| Qué | Cantidad |
|---|---|
| Manejadores `onPress=` (app + componentes) | 642 |
| `<Pressable>` | 155 |
| `<Button>` / `<EdButton>` | 225 |
| `<Link>` / `TouchableOpacity` | 0 / 0 |
| Llamadas de navegación (push, replace, navigate, dismissTo, href), en 249 líneas | 232 |
| Salidas externas (navegador, WhatsApp, Ajustes, compartir) | 20 |
| `router.back()` | 30 |
| Destinos con ruta inexistente | **0** |
| `onPress` vacío, no-op o solo `console.*` | **0** (y 1 botón sin `onPress`, a propósito deshabilitado: A26) |
| Hallazgos P0 (cierre o salida no querida) | **0** |
| Hallazgos P1 (clic muerto o callejón) | **3** |
| Hallazgos P2 (confuso) | **24** (más 4 defectos pequeños nuevos en §4.5: D1, D2, D5, D6) |
| Pantallas con estructura distinta claro/oscuro | **2** (Hoy, con 3 ramas, y Ajustes) |
| Pantallas con estructura distinta por «Vista simple / completa» | **al menos 12** (ver §4.1) |
| Ejercicios sin foto en la lista (ícono de pesa) | **10** de 92 |
| Miniaturas en otro estilo | 3 violeta CGI + 26 oscuras de gimnasio |
| Pantallas sin el sistema editorial | 45 de 70 (más 4 mixtas) |

**Conclusión corta:** ninguna ruta rota y ningún botón vacío. Los problemas son **callejones por interruptores** (planes, chat y servidor apagados) y **etiquetas que prometen algo que la pantalla no hace**.

---

## 2. Dos premisas que el código corrige

1. **Entrenar no cambia por el tema, sino por «Vista simple / completa».** `src/app/(tabs)/training.tsx:97-133` solo mira `useAdvanced()`: «Mis rutinas», «Explorar» y «Lista de ejercicios» son la vista simple (captura 12); la cuadrícula con Agenda, Progreso y Herramientas es la vista completa (capturas 04–05). Los dos controles están juntos en Ajustes (`settings.tsx:579-598`, «Modo» y luego «Apariencia»). **Pedir a Marcos que confirme en el ZTE qué vista tenía en cada captura.**
2. **Inicio «¿Qué quieres hacer?» es igual en claro y en oscuro.** `src/app/index.tsx` no tiene ninguna rama por tema: es el diseño viejo en los dos. Marcos solo lo vio en claro.

Además:
- **La captura 11 no es Perfil**, es la calculadora de Macros (`components/macros/MacrosSimple.tsx:153-154`, clave `macrosArea.height` = «Altura»). Perfil usa «Estatura» y deja la etiqueta de pulgadas en blanco.
- **Diagnóstico técnico no es solo de QA**: aparece en todas las versiones (`settings.tsx:450` y `:776`). Solo el botón «Abrir PDF de prueba (QA)» está limitado a QA (`LibraryPdfQaButton.tsx:18`). Los archivos que se cambian en tienda (`metro.store-stubs.js`) no incluyen Diagnóstico.

---

## 3. A) Cada clic, por pantalla

Severidad: **P0** cierre o salida no querida · **P1** clic muerto o callejón · **P2** confuso.

### Inicio (`src/app/index.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A1 | `index.tsx:26` «Planes» | En tienda abre Planes vacío (ver A9). | P2 | Ocultar la fila si Planes no tiene contenido, o mandar a Premium. |
| A2 | `GlobalBottomNav.tsx:29`, `editorial.tsx:77` | En las pantallas con cabecera «Come Feliz» el logo sí lleva a Inicio (`AppHeader.tsx:55`, `goHome`). En las **pestañas** el logo es `EdBrand`, que no se toca, y la barra no tiene Inicio: desde una pestaña solo se vuelve con «atrás» de Android. | P2 | Que `EdBrand` haga lo mismo que `AppHeader` (`goHome`). La barra no cambia. |

### Hoy / Tu día (`src/app/(tabs)/today.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A3 | `bottomTabs.ts:19` + `(tabs)/_layout.tsx` (`headerShown:false`) | `/today` no tiene barra inferior ni botón Atrás. Solo se sale con el gesto del sistema. | P2 | Añadir `/today` a `GLOBAL_BAR_PATHS` (sin pestaña nueva) o un `SettingsBack`. |

### Macros (pestaña)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A4 | `bottomTabs.ts:10,19,25` | La pestaña «Macros» abre `/macros` y ahí **la barra desaparece**: parece que salió de la app. | P2 | Añadir `/macros` a `GLOBAL_BAR_PATHS` y marcarla activa en `activeGlobalTab`. |

### Entrenar (`src/app/(tabs)/training.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A5 | `:135-139` «Rutinas de Marcos» | Con el chat apagado va a `/plans`. En QA Planes no vende («Compra no disponible»); en tienda Planes está vacío. **Callejón** (captura 05). | **P1** | **Ocultarla** salvo que `FEATURES.chat` o `canSellLine(...)` estén encendidos. Así lo pide la regla del 7-dic en `plans.tsx:50-53`: en tienda no se muestran filas que solo dicen «no activo». |
| A6 | `:35` «Progreso» | Abre `/progress`, que es progreso de **comida y peso**, no de entrenamiento. | P2 | Renombrar «Progreso general» o mandarlo a Récords y Constancia. |
| A7 | `:36` «Herramientas» → `workout-tools.tsx:16-18` | Pantalla con 3 botones que repiten Récords, Progreso y Comparar. | P2 | Quitar la tarjeta y poner «Comparar récords» dentro de Récords. |
| A8 | `:125-133` «Tu entrenamiento, paso a paso» | Repite 4 tarjetas de la cuadrícula, todas con el mismo ícono `planes`. | P2 | Ver §4.2. |
| A25 | `:25` «Mis récords» → `records.tsx:68,310` | En la vista completa la pantalla se titula «Historial» y abre la pestaña «Fechas»: la etiqueta no coincide. | P2 | Título y pestaña inicial «Mis récords» en las dos vistas. |

### Planes (`src/app/(tabs)/plans.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A9 | `:48-69` | **Tienda:** las seis filas se ocultan (`plansStore` y `chat` apagados). La pestaña solo muestra el título y `plans.hub.storeEmpty` («Aquí verás los retos y planes que tengas con tu coach»): **una pestaña de la barra entera es un callejón**. | **P1** | **Decisión de Marcos** (la barra no se toca y la regla del 7-dic prohíbe filas «no activo»): (a) publicar con la venta encendida, (b) un contenido gratis que sí funcione (por ejemplo la guía de ejemplo), o (c) aceptar el texto vacío sabiendo que es un callejón. |
| A10 | `:101-110` «Mi plan» (QA) | Fila visible con «Esta sección aún no está activa» y «No disponible». No responde, pero parece tocable. | P2 | Ocultarla: `showMine = FEATURES.chat`. |
| A26 | `plan-eligibility.tsx:242` (QA) | Botón «Comprar pronto» deshabilitado al final del cuestionario de ejemplo. Se ve que no responde, pero promete una compra. | P2 | En la vista previa, cambiarlo por un texto («La compra aún no está activa») en vez de un botón. |

### Coach (`src/app/(tabs)/coach.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A11 | `:75` «Planes» | Dice «Consulta las opciones en Planes», pero `plansDestination` (`coachRoutes.ts:10-14`) abre `/premium`, o `/workout` en tienda con código activo. | P2 | Ir siempre a `/plans`, o adaptar el texto al destino. |
| A12 | `:76` «Mensajes» | Abre `/chat`, que con el chat apagado es «Chat no disponible» (pantalla aprobada por Marcos, `chatUnavailable.tsx:15`). La etiqueta promete mensajes. | P2 | **Decisión de Marcos:** mantener la pantalla aprobada y cambiar el texto de la fila («Mensajes · aún no activos»), u ocultar la fila mientras el chat esté apagado. |
| A13 | `:79-81` «Enviar chequeo» (solo QA) → `checkin.tsx:203` | El botón «Enviar» termina en «no disponible». | P2 | En QA, llamarlo «Probar chequeo (no se envía)». |
| A14 | `:130` «Ver planes» (tienda) | Va a `/premium`. Si la tienda no carga productos, muestra «no disponible» (`premium.tsx:202`). | P2 | Revisar con claves reales antes de publicar. |

### Más · Ajustes · Privacidad · Premium

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A15 | `settings.tsx:709,719,727,730,758`, `privacy-info.tsx:49,51`, `premium.tsx:231-232` | **QA:** `LEGAL_URLS` se arma con `API_URL` vacío, así que Soporte, Privacidad, Términos, Fuentes y Borrar cuenta muestran «No se pudo abrir la página». **9 clics muertos** (captura 06). | **P1** (QA) | Separar `LEGAL_BASE_URL` de `API_URL` (las páginas son públicas) o llevar los textos dentro de la app. |
| A16 | `settings.tsx:450,776` Diagnóstico | Visible en todas las versiones, también en tienda. | P2 | Limitarlo a QA (`applicationId` termina en `.qa`) o a `__DEV__`. Ver §4.5. |
| A17 | `settings.tsx:393,397,451` | «Preferencias», «Gestionar mis datos» y «Datos y almacenamiento» solo bajan dentro de la misma pantalla, pero tienen flecha de «ir a otra». | P2 | Usar el ícono «↓ en esta página» o abrir pantallas propias. |
| A18 | Texto de fuentes al pie (`settings.dataSources`) | Muy largo en el teléfono (captura 06). | P2 | Resumirlo en una línea con un enlace a «Fuentes de los datos». |

### Registrar entrenamiento / Lista de ejercicios (`src/app/workout-library.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A19 | `:155-160` | Los chips «Favoritos» y «Buscar» funcionan como un interruptor. «Buscar» se repite en el chip, en la etiqueta y en el campo (captura 03). | P2 | Control segmentado «Todos · Favoritos» y el buscador siempre visible. |

### Mapa corporal (`src/app/workout-map.tsx`)

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A20 | `:214` «Sóleo ↪» | La flecha ↪ quiere decir «se ve en la vista de espalda», pero nadie lo entiende. | P2 | Texto «Sóleo · ver espalda» con el ícono `swap-horizontal`. |
| A21 | `:241` «Elige una zona…» | Estado vacío sin ayuda. | P2 | Una pista con 2–3 zonas tocables («Prueba Pectoral o Cuádriceps») y el mismo texto de ayuda del encabezado. |

### Enlaces profundos y pantallas sin salida

| # | Dónde | Qué pasa | Sev. | Arreglo |
|---|---|---|---|---|
| A22 | No existe `src/app/+not-found.tsx`; `_layout.tsx:165` abre cualquier ruta guardada sin validar | Un enlace `comefeliz://ruta-que-no-existe` muestra la pantalla por defecto de expo-router («Unmatched Route», en inglés). | P2 | Crear `+not-found.tsx` editorial con «Volver a Inicio». Validar en `takeStartupLink` contra la lista de rutas. |
| A23 | `guide.tsx:154`, `exercises.tsx:33`, `intake.tsx:127`, `plan-product.tsx:73`, `plan-eligibility.tsx:106` | **Tienda:** devuelven `null`. Son pantallas sin cabecera (`headerShown:false`), así que por enlace profundo se ve **una página en blanco sin Atrás**. Desde la app no se llega (los accesos están ocultos). | P2 | En lugar de `null`, mostrar un estado «No disponible en esta versión» con Atrás. |
| A27 | `workout-agenda.tsx:21`, `workout-tools.tsx:11`, `records-compare.tsx:27` | En la vista simple, estas pantallas redirigen sin aviso a Entrenar. Desde la app no se llega (sus accesos solo existen en la vista completa); sí por enlace profundo. | P2 | Aceptable. Si se unifican las vistas (§4.1), quitar las redirecciones. |
| A24 | `chat.tsx:496,508`, `scan.tsx:84` | `Linking` sin `.catch`: si falla, la promesa queda sin manejar. | P2 | Añadir `.catch(() => Alert.alert(t('common.linkFailed')))`. |

### Salidas intencionales (no son errores)

| Tipo | Dónde | Nota |
|---|---|---|
| WhatsApp | `meal.tsx:150`, `coach-send.tsx:123`, `chat.tsx:496` | Sale de la app a propósito. |
| Navegador interno | `food.tsx:593`, `supplement.tsx:221,234`, `ExerciseImage.tsx:99`, más las legales de A15 | En QA las legales fallan (A15). |
| Ajustes del teléfono | `scan.tsx:84`, `reminders.tsx:350`, `pending-photos.tsx:127`, `chat.tsx:508` | — |
| Google Play (canjear) | `lib/purchases.ts:256` | — |
| Compartir | `diagnostics.tsx:48`, `records.tsx:301`, `my-supplements.tsx:82` | — |

La tabla completa de los 249 lugares de navegación está en el **Anexo**.

---

## 4. B) Diseño

### 4.1 Claro vs oscuro: dónde cambia la estructura

Ramas que cambian **qué se muestra** (no solo el color):

| Pantalla | Archivo:línea | Claro | Oscuro |
|---|---|---|---|
| **Hoy** | `today.tsx:533` | Sin botón de recordatorios | Con botón de recordatorios |
| **Hoy** | `today.tsx:570-581` | Agua + Movimiento | **Más** la tarjeta `MoveRoutineCard` (rutina) |
| **Hoy** · Movimiento | `hoyEditorial.tsx:316-345` | Toda la tarjeta se toca y lleva foto | Tarjeta sin foto, con botón (i) que abre un aviso |
| **Ajustes** | `settings.tsx:373-385` | `SettingsHeroLight` (foto) | `EdBrand` + `EdTitle` |
| **Ajustes** | `settings.tsx:389-470` | Secciones Cuenta, Preferencias, **Ayuda y control** (con Diagnóstico) | Secciones Perfil, Privacidad y datos, Accesibilidad, Apariencia, con banda de foto |

Ramas solo de **color, sombra o texto** (no son estructura): `hoyEditorial.tsx:192,199,252,265,387,398`, `ajustesEditorial.tsx:176-177`, `progresoEditorial.tsx:40`, `coach.tsx:305`, `add.tsx:365,387`, `components/today.tsx:259,338`, `WinTile.tsx:25` (relieve), `formEditorial.tsx:24-35`, `supplementsEditorial.tsx:40`, `chatUnavailable.tsx:26-57`, `PlansWelcome.tsx:87` (foto clara u oscura), `consistency.tsx:251` (gris de medallas), `LogoCEntrance.tsx:57` (disco detrás del logo), `editorial.tsx:93,316`, `ui.tsx:280,482,728`, `TuDiaCard.tsx:93`, `chatView.tsx:101`, `typography.tsx:45` (en oscuro el texto pequeño baja de 700 a 600).

Ramas por **«Vista simple / completa»** (`useAdvanced`), que Marcos confunde con el tema:

| Pantalla | Archivo:línea | Qué cambia |
|---|---|---|
| Entrenar | `training.tsx:97-133, 140` | Cuadrícula de 9 y «paso a paso» frente a 4 tarjetas con «Explorar» |
| Mis rutinas | `routines.tsx:163` | Filtros por tipo |
| Récords | `records.tsx:68,161,310,377,473` | Título «Historial» o «Mis récords», pestaña inicial, pestaña «Músculos», botón «Comparar» |
| Lista de ejercicios | `workout-library.tsx:96,178,216` | Botón y hoja de «Filtrar» |
| Agenda, Herramientas, Comparar récords | `workout-agenda.tsx:21`, `workout-tools.tsx:11`, `records-compare.tsx:27` | En la vista simple redirigen a Entrenar |
| Metas | `goals.tsx:105` | Botón «Reparto de proteína» |
| Comida del día | `meal.tsx:278,290` | Datos extra y micronutrientes |
| Progreso | `progress.tsx:332,348` | Tarjetas extra |
| Hoy | `today.tsx:195` | Comportamiento al abrir |
| Ajustes, Bienvenida | `settings.tsx:582`, `onboarding.tsx:144-152` | Donde se elige la vista |

**Inicio** (`index.tsx`) no tiene ninguna de las dos ramas: siempre es el diseño viejo.

**Propuesta:** un solo esqueleto por pantalla. El tema cambia solo colores. La vista simple **oculta** secciones; no reordena ni renombra («Mis rutinas» frente a «Rutinas», «Lista de ejercicios» frente a «Explorar»).

### 4.2 Entrenar: problemas y estructura limpia

Problemas vistos en las capturas 04, 05 y 12:
- **Cuadrícula desbalanceada:** «Registrar entrenamiento» es la única tarjeta con texto de ayuda (`training.tsx:65,86`). Su fila crece y «Mis récords», que va al lado (47 % de ancho, `flexGrow:1`), se estira vacía.
- **«Paso a paso» repite** Rutinas, Agenda, Registrar y Récords (`:51-56`), todas con el ícono portapapeles (`icon="planes"`, `:128`).
- «Progreso» y «Herramientas» llevan a contenido que no es de entrenamiento o que está repetido (A6, A7).
- «Rutinas de Marcos» es un callejón (A5).

Estructura propuesta, igual en las dos vistas (la simple oculta lo marcado con *):

1. **Encabezado** `ServiceHeading` (como hoy).
2. **Tarjeta principal, ancho completo:** «Registrar entrenamiento», con el texto de ayuda **solo aquí**. Si hay una rutina asignada hoy: «Empezar: {rutina}».
3. **Sección «Rutinas»** (encabezado con el estilo nuevo, §4.4): Mis rutinas · Crear rutina · Agenda*. Tres tarjetas de la misma altura, sin texto de ayuda.
4. **Sección «Explorar»:** Lista de ejercicios · Mapa corporal. Dos tarjetas iguales.
5. **Sección «Tu progreso»:** Mis récords (con la última marca, si existe) · Comparar récords*.
6. **Primera vez** (0 rutinas): una sola tarjeta guía con 3 pasos numerados y **un ícono distinto por paso**. Sustituye a «paso a paso», que desaparece.
7. «Rutinas de Marcos» solo si el chat o la venta están encendidos.

Técnica: tarjetas con `minHeight` fija y `alignItems:'flex-start'` por fila, o filas de 2 y 3 sin `flexGrow`. Así ninguna se estira vacía.

### 4.3 Lista de ejercicios: fotos que faltan y estilos distintos

La fila de la lista (`components/Sw15ExerciseLibraryRow.tsx:29-31`) busca la foto solo en `ESPALDA_V21_THUMBS`, `SW15_APPROVED_CATALOG_POSES` y `SELECTION_POSES`. Excluye `superman` a propósito. **No usa** `exerciseThumb()` (`lib/exerciseThumb.ts:14-16`), que también mira `videoThumbs` y `OWN_EXERCISE_STILLS`. El resto de la app sí lo usa.

**10 ejercicios con ícono de pesa** (de 92):

| id | Nombre | Hay miniatura en otro registro | Video en revisión |
|---|---|---|---|
| `squat` | Sentadilla | `videoThumbs` | — |
| `superman` | Superman | `videoThumbs` y `ESPALDA_V21_THUMBS` (excluida a propósito: no debe salir en «Dorsales») | — |
| `sentadilla-con-barra` | Sentadilla con barra | `videoThumbs`, fotos propias, video | — |
| `caminata-con-mancuernas` | Caminata con mancuernas | `videoThumbs`, fotos propias, video de la selección | — |
| `extension-de-cadera-en-maquina` | Extensión de cadera en máquina | `videoThumbs`, fotos propias, video (con reserva: «encuadre») | — |
| `elevacion-de-rodillas-en-estacion` | Elevación de rodillas en estación | `videoThumbs`, fotos propias, video | — |
| `peso-muerto-con-barra` | Peso muerto con barra | `videoThumbs`, fotos propias, video | — |
| `levantarse-del-piso-sin-salto` | Levantarse del piso sin salto | `videoThumbs`, fotos propias | **sí** |
| `paso-lateral-en-semisentadilla` | Paso lateral en semisentadilla | `videoThumbs`, fotos propias | **sí** |
| `peso-muerto-rumano-con-mancuernas` | Peso muerto rumano con mancuernas | `videoThumbs`, fotos propias | **sí** |

- **Código (rápido):** que la fila use `exerciseThumb()` como último recurso, manteniendo la exclusión de `superman` en la lista de espalda. Los 10 tendrían imagen hoy. Para los 3 en revisión, mejor sus fotos propias (`OWN_EXERCISE_STILLS`) que el fotograma del video.
- **Equipo de medios:** par aprobado (inicio y final, estilo de la selección) para los 10 ids de arriba.

**Miniaturas en otro estilo** (color medio medido en cada archivo):

| Estilo | ids | Nota |
|---|---|---|
| **Violeta CGI** (render 3D) | `sentadilla-goblet`, `elevacion-lateral-con-mancuernas`, `glute_bridge` | Coinciden con `MEDIA_PROVISIONAL` «cgi-violeta» (`higgsfieldSelection.ts:285-295`). Aprobadas «con reserva». |
| **Muy oscuras** (gimnasio de noche, brillo medio 32–63 de 255) | 26 de las 28 `cf-sw15-*`; todas menos `cf-sw15-leg-curl` y `cf-sw15-banded-standing-curl`, que tienen brillo ≈ 120 (por ejemplo `cf-sw15-hack-squat`, `cf-sw15-front-squat`, `cf-sw15-step-ups`, `cf-sw15-side-lying-hip-abduction`, `cf-sw15-one-arm-lat-pulldown`, `cf-sw15-smith-machine-calf-raise`) | En el tema oscuro se pierden; la selección Higgsfield, sin contar las violeta, tiene brillo de 82 a 174. |
| Algo oscuras (Espalda V2.1) | `dominada-asistida`, `remo-en-maquina-con-apoyo` (brillo ≈ 83) | Aceptables. |

Para el equipo de medios: rehacer las 3 violeta y, en una segunda tanda, aclarar o rehacer las 26 `cf-sw15-*` oscuras con el fondo claro de la selección.

### 4.4 Encabezados que parecen opciones

Hoy los títulos de sección y los títulos de opción usan casi el mismo estilo: color `c.text`, peso 600, tamaño entre 14 y 16.

| Componente | Estilo actual | Usos | Choca con |
|---|---|---|---|
| `SectionTitle` (`ui.tsx:251`) | `font.large` (16) · 600 · `c.text` | 82 en 40 archivos | Título de `OptionCard` (`ui.tsx:581`, 14 · 600 · `c.text`) |
| `PageHeader` (`ui.tsx:232`) | serif `font.page` · 600 | 40 en 35 archivos | — (es título de página) |
| `EdSectionTitle` (`editorial.tsx:388`) | `edType('sectionTitle')` = h2 · 600 | 6 | — |
| `CardTitle` (`editorial.tsx:378`) | h3 serif · 600 | 7 | — |
| `ServiceHeading` / `BlockTitle` | serif · 600 | 3 / 2 | — |
| `Title` (`ui.tsx:193`) | `font.title` · 600 | 15 | — |
| Encabezados sueltos (`accessibilityRole="header"`) | 83 en total; unos 30 con `font.body`/`font.large` · 600 · `c.text` | 83 | Filas y tarjetas |

Ejemplos claros:
- **«Explorar»** en Entrenar simple (`training.tsx:113`): `DisplayText` a `font.body`, el mismo tamaño que los títulos de tarjeta. En la vista completa, «Explorar» es una tarjeta.
- **«Más opciones»** en Inicio (`index.tsx:146`): `font.body` · 600, idéntico a los títulos de fila.
- «Unidades» y «Actividad habitual» en Macros (`MacrosSimple.tsx:127,142` y el título de `ChoiceGrid`): `Small` con 600, más pequeños que las opciones.
- «Zonas musculares» y «Ejercicios directos» en el Mapa (`workout-map.tsx:135`): `font.large` · 600 · `c.text`, igual que la zona elegida.

**Propuesta de token.** Ojo: `sectionTitle` ya existe en `ED_TYPE` y apunta a h2, así que el rol nuevo se llama de otra forma.

- **Rol nuevo `type.heading`:** tamaño 16/22, peso **700**, sin serif, `track 0.01`, `floor 14`.
  - Hay que añadirlo en `TYPE_ROLES`, `TYPE_ALIASES` y `TYPE_MAX_MULTIPLIER` (`theme/index.ts:497,523,542`), y en las pruebas de tema.
  - El comentario de `TYPE_ROLES` reserva el 700 para h1, display y números grandes: hay que actualizar esa regla.
  - En oscuro, `darkSmallText` (`typography.tsx`) baja a 600 el texto de tamaño de cuerpo o menor. `heading` (16) queda por encima del cuerpo (14), así que conserva el 700.
- **Color nuevo `c.heading`**, distinto de `c.primary` y `edPeach` (selección y acción):

| Tema | Valor propuesto | Contraste sobre el fondo | Comparación |
|---|---|---|---|
| Claro | `#2E6F5B` (el `accent` actual) | 5,45:1 sobre `#F7F5F1` · 5,79:1 sobre tarjeta | Texto `#183E33` 10,9:1 · primario `#B74426` 5,0:1 |
| Oscuro | `#A9D6C1` (el `accent` actual) | 10,5:1 sobre `#10201B` · 9,2:1 sobre tarjeta | Melocotón `#FFB39F` 9,8:1 |

  - `c.accent` está definido en la paleta pero **ninguna pantalla lo usa** (búsqueda de `c.accent` = 0), así que se puede convertir en `c.heading` sin chocar con nada. `c.brand` (el mismo verde en oscuro) solo se usa en bordes y un ícono decorativo.
  - **Ojo en claro:** `#2E6F5B` es un verde, igual que el texto `#183E33`. Se distingue sobre todo por el brillo y el peso 700, no por el tono. Si Marcos quiere un tono claramente distinto, la alternativa es ocre `#7E5C08` (5,64:1), pero hoy es el color de «grasas» en los macros.
  - En oscuro `#A9D6C1` es también `edMint`, que el Mapa corporal usa como color de **acción y de selección** (`workout-map.tsx:56-57` opción elegida, `:155,182,232,257` enlaces y conteo). Para que verde quiera decir «título» y melocotón «acción o selección», esos usos pasan a `edPeach`, como en el resto de la app.
- **Migración:** `SectionTitle` → `type.heading` + `c.heading`. Los encabezados sueltos de la tabla → `SectionTitle`. Las opciones seleccionadas siguen con `c.primary`.

### 4.5 Defectos pequeños

| # | Pantalla | Defecto | Arreglo | Archivo |
|---|---|---|---|---|
| D1 | Macros (captura 11) | «Altura» dos veces (pies y pulgadas), apiladas en el ZTE (`compact`). | Etiquetas «Altura (pies)» y «Pulgadas», o una sola etiqueta para la fila, como en Perfil (`ProfileForm.tsx:251-275`). Unificar «Altura» y «Estatura». | `MacrosSimple.tsx:153-154`, `i18n/es.ts:68,420` |
| D2 | Mapa corporal (captura 10) | La lista de zonas es plana: filas de texto sin ícono ni cantidad. | Cada zona con el número de ejercicios y un chevron. Agruparlas por región (tren superior, core, tren inferior). | `workout-map.tsx:188-217` |
| D3 | Mapa corporal | «Ejercicios directos» vacío sin ayuda. | Ver A21. | `workout-map.tsx:241` |
| D4 | Mapa corporal | «Sóleo ↪» con un ícono raro. | Ver A20. | `workout-map.tsx:214` |
| D5 | Diagnóstico (capturas 08 y 09) | «write_while_exclusive ✓ … database is locked» parece un error, pero es la prueba esperada (`lib/diagnostics.ts:192-203`, siempre `ok:true`). | Etiqueta humana: «Bloqueo de escritura: correcto. La segunda escritura esperó o fue rechazada, como debe.» Detalle técnico plegado. | `lib/diagnostics.ts`, `diagnostics.tsx` |
| D6 | Diagnóstico | «module=missing ready=false» (QA no trae AdMob). | «Anuncios: no incluidos en esta versión (QA).» Mostrar `module=missing` solo dentro de «Detalles». | `lib/ads.ts:167`, `diagnostics.tsx` |
| D7 | Diagnóstico | No es solo de QA (ver A16). | Limitarlo a QA o a desarrollo. Nombres de prueba en español. | `settings.tsx:450,776` |
| D8 | Registrar entrenamiento | Favoritos y Buscar repetidos (A19). | Segmentado. | `workout-library.tsx:155-160` |
| D9 | Más / legal | Pie de fuentes larguísimo (A18). | Una línea y un enlace. | `settings.tsx` (`settings.dataSources`) |

### 4.6 Pantallas que aún no usan el diseño editorial

Criterio: la pantalla usa `Screen` / `PageHeader` / `Card` de `ui.tsx` (cabecera `AppHeader` «Come Feliz» con flecha) en vez de `EdScreen` + `EdBrand` / `EdTitle` / `EdCard`, o tamaños sueltos `font.*` en vez de `type.*`.

| Grupo | Pantallas | Qué falta |
|---|---|---|
| **Entrada** | `index` (Inicio) | Todo: `SafeAreaView` y filas propias, `font.*` (8 usos), sin foto ni `EdBrand`. **Prioridad 1.** |
| **Entrenar** | `routines`, `routine-edit`, `routine-run`, `records`, `records-compare`, `workout-agenda`, `workout-tools`, `workout-exercise`, `workout-library`, `training-in-progress` | `Screen` + `PageHeader` + `Card`, botones `Button` de `ui`. `records` usa `font.*` 10 veces. |
| **Mapa** | `workout-map` | Estilo propio (`font.*` 11 veces, secciones con borde a mano), sin `EdBrand`. |
| **Comida** | `food`, `meal`, `recipe`, `custom-food`, `copy-meal`, `save-meal`, `saved-meals`, `plate`, `compare`, `photo`, `voice`, `scan`, `pending-photos` | `Screen`, `Card`, `ListRow` de `ui`. `food` usa `font.*` 12 veces. |
| **Seguimiento** | `macros` (+ `MacrosSimple`), `consistency`, `weekly-review`, `month`, `measurements`, `progress-photos`, `wins`, `fasting`, `habits`, `protein-split`, `reminders` | Igual. `consistency`, `weekly-review` y `reminders` usan `font.*` más de 10 veces cada una. |
| **Cuenta y legal** | `profile`, `goals`, `privacy-info`, `premium`, `redeem`, `new-phone`, `share`, `diagnostics`, `onboarding` | Igual. |
| **Coach** | `checkin`, `coach-send`, `my-plan` (estado apagado) | Igual. |
| Mixtas | `add`, `weight`, `what-to-eat`, `workout` | Arriba editorial y abajo `ui.tsx`. |

Ya editoriales: las pestañas `today`, `training`, `log`, `plans`, `coach`, `progress` y `settings`, además de `supplements`, `supplement`, `my-supplements`, `my-foods`, `plan-product`, `plan-eligibility`, `intake`, `guide`, `exercise`, `exercises` y `chat` (sin chat).

---

## 5. Lista priorizada de arreglos

Esfuerzo: **S** menos de medio día · **M** 1–2 días · **L** más de 2 días.

### 5.1 Clics muertos y salidas

| Pri. | Arreglo | Archivos | Esf. |
|---|---|---|---|
| 1 | «Rutinas de Marcos»: ocultarla mientras no haya chat ni venta (A5) | `(tabs)/training.tsx` | S |
| 2 | Planes en tienda: **decisión de Marcos** entre las opciones de A9; ocultar la fila «Planes» de Inicio mientras esté vacía (A1) | `(tabs)/plans.tsx`, `index.tsx`, `i18n/*` | M |
| 3 | Enlaces legales en QA: `LEGAL_BASE_URL` propio (A15) | `config.ts`, `settings.tsx`, `privacy-info.tsx`, `premium.tsx` | S |
| 4 | Sin chat: ocultar «Mi plan» (A10) y decidir el texto de «Mensajes» (A12) | `(tabs)/coach.tsx`, `(tabs)/plans.tsx`, `lib/coachRoutes.ts` | S |
| 5 | `+not-found.tsx` y validar el enlace de arranque (A22) | `src/app/+not-found.tsx` (nuevo), `lib/startupLink.ts` | S |
| 6 | Pantallas `null` → estado «No disponible» con Atrás (A23) | `guide.tsx`, `exercises.tsx`, `intake.tsx`, `plan-product.tsx`, `plan-eligibility.tsx` | S |
| 7 | Barra en `/today` y `/macros`; el logo lleva a Inicio (A2–A4) | `lib/bottomTabs.ts`, `components/editorial.tsx` | S |
| 8 | Etiquetas que no coinciden: Coach «Planes», «Enviar chequeo» en QA, «Progreso» de Entrenar (A6, A11, A13) | `(tabs)/coach.tsx`, `(tabs)/training.tsx`, `i18n/*` | S |
| 9 | `Linking` con `.catch` (A24) | `chat.tsx`, `scan.tsx` | S |
| 10 | Filas que solo bajan en Ajustes: otro ícono (A17) | `(tabs)/settings.tsx`, `ajustesEditorial.tsx` | S |

### 5.2 Unificar temas

| Pri. | Arreglo | Archivos | Esf. |
|---|---|---|---|
| 1 | Inicio editorial (`EdScreen`, `EdBrand`, `type.*`), igual en los dos temas | `index.tsx` | M |
| 2 | Ajustes: mismas secciones en claro y en oscuro; solo cambia la foto | `(tabs)/settings.tsx` | M |
| 3 | Hoy: recordatorios y `MoveRoutineCard` en los dos temas | `(tabs)/today.tsx` | S |
| 4 | Vista simple = ocultar secciones, sin renombrar ni reordenar | `training.tsx`, `routines.tsx`, `records.tsx`, `progress.tsx` | M |

### 5.3 Rediseño de Entrenar

| Pri. | Arreglo | Archivos | Esf. |
|---|---|---|---|
| 1 | Arreglo inmediato de la cuadrícula: sin texto de ayuda en las tarjetas y alturas iguales | `(tabs)/training.tsx` | S |
| 2 | Quitar «paso a paso»; tarjeta de primera vez con íconos distintos | `(tabs)/training.tsx`, `coachServicesEditorial.tsx` (íconos) | S |
| 3 | Estructura §4.2 (Hoy · Rutinas · Explorar · Tu progreso), sin «Herramientas» | `(tabs)/training.tsx`, `workout-tools.tsx`, `records.tsx`, `i18n/*` | M |
| 4 | Pasar a editorial las pantallas de Entrenar (§4.6) | `routines`, `routine-*`, `records*`, `workout-*` | L |

### 5.4 Fotos de ejercicios (para el equipo de medios)

| Pri. | Arreglo | Archivos / ids | Esf. |
|---|---|---|---|
| 1 | La fila usa `exerciseThumb()` como último recurso (sin `superman` en la lista de espalda; fotos propias antes que el fotograma de video en los 3 en revisión) | `components/Sw15ExerciseLibraryRow.tsx` | S |
| 2 | Par aprobado de fotos para: `squat`, `superman`, `sentadilla-con-barra`, `caminata-con-mancuernas`, `extension-de-cadera-en-maquina`, `elevacion-de-rodillas-en-estacion`, `peso-muerto-con-barra`, `levantarse-del-piso-sin-salto`, `paso-lateral-en-semisentadilla`, `peso-muerto-rumano-con-mancuernas` | `assets/exercises/higgsfield-selection/`, `data/higgsfieldSelection.ts` | L |
| 3 | Rehacer las 3 violeta CGI: `sentadilla-goblet`, `elevacion-lateral-con-mancuernas`, `glute_bridge` | ídem | M |
| 4 | Aclarar o rehacer las 26 `cf-sw15-*` oscuras (todas menos `leg-curl` y `banded-standing-curl`) | `assets/exercises/sw15-approved/` | L |

### 5.5 Estilo de encabezados

| Pri. | Arreglo | Archivos | Esf. |
|---|---|---|---|
| 1 | Rol `type.heading` (700) y color `c.heading`, con pruebas | `theme/index.ts`, `theme/__tests__/*` | S |
| 2 | `SectionTitle` con el estilo nuevo (82 usos de golpe) | `components/ui.tsx` | S |
| 3 | Encabezados sueltos → `SectionTitle` (unos 30: Inicio, Entrenar, Mapa, Macros, Hoy, Micros…) | §4.4 | M |
| 4 | Opciones y enlaces del Mapa de `edMint` a `edPeach` | `workout-map.tsx` | S |

### 5.6 Defectos pequeños

| Pri. | Arreglo | Archivos | Esf. |
|---|---|---|---|
| 1 | «Altura» doble (D1) | `macros/MacrosSimple.tsx`, `i18n/*` | S |
| 2 | Diagnóstico: solo QA y textos claros (D5–D7) | `settings.tsx`, `diagnostics.tsx`, `lib/diagnostics.ts`, `lib/ads.ts` | S |
| 3 | Mapa: zonas con cantidad, estado vacío con ayuda, «Sóleo · ver espalda» (D2–D4) | `workout-map.tsx` | S |
| 4 | Favoritos/Buscar → segmentado (D8) | `workout-library.tsx` | S |
| 5 | Pie de fuentes corto (D9) | `settings.tsx`, `i18n/*` | S |

### Las 15 primeras, en orden

1. «Rutinas de Marcos» sin callejón (5.1-1) · S
2. Enlaces legales en QA (5.1-3) · S
3. Planes en tienda: decisión de Marcos y luego el cambio (5.1-2) · M
4. Fila de ejercicios con `exerciseThumb()`: 10 fotos hoy (5.4-1) · S
5. Cuadrícula de Entrenar equilibrada (5.3-1) · S
6. Quitar «paso a paso» (5.3-2) · S
7. `type.heading` + `c.heading` + `SectionTitle` (5.5-1/2) · S
8. Inicio editorial (5.2-1) · M
9. «Mi plan» oculto y texto de «Mensajes» sin chat (5.1-4) · S
10. «Altura» doble (5.6-1) · S
11. Diagnóstico solo QA y textos claros (5.6-2) · S
12. Ajustes con las mismas secciones en los dos temas (5.2-2) · M
13. `+not-found` y pantallas `null` (5.1-5/6) · S
14. Barra en `/today` y `/macros` (5.1-7) · S
15. Mapa corporal: zonas, vacío y Sóleo (5.6-3) · S

---

## Anexo · Inventario de navegación

Generado del código en `f27286ed`: 252 llamadas en 249 líneas de 71 archivos. Incluye `router.push / replace / navigate / dismissTo`, `href={…}` y las salidas externas (`openPage`, `Linking`, `Share`). No incluye `router.back()` (30), las redirecciones `<Redirect href="…">` ni los `onPress` que solo cambian estado en la misma pantalla.

- «Destino» son las rutas literales que hay **dentro de los paréntesis de esa llamada**. Cuando hay varias («/meal o /add»), la llamada elige una según el estado.
- Si el destino es calculado, se explica con una nota.
- «¿Existe?» compara cada ruta literal con los archivos de `src/app`, grupo `(tabs)` incluido.

**app/(tabs)/_layout.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 18 | href | /onboarding | sí |

**app/(tabs)/coach.tsx** (15)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 75 | router.push | /plans · /premium · /workout según versión | sí |
| 76 | router.push | /chat («Chat no disponible») | sí |
| 80 | router.push | /checkin | sí |
| 114 | href | /coach-send | sí |
| 115 | href | /coach-send | sí |
| 120 | router.push | /chat | sí |
| 121 | router.push | /my-plan | sí |
| 125 | router.push | /coach-send | sí |
| 126 | router.push | /redeem | sí |
| 130 | router.push | /plans (QA) · /premium (tienda) | sí |
| 131 | router.push | /redeem | sí |
| 167 | router.push | /plans (QA) · /premium (tienda) | sí |
| 300 | router.push | /intake | sí |
| 300 | router.push | /my-plan | sí |
| 308 | router.push | href recibido por el componente | sí |

**app/(tabs)/log.tsx** (8)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 62 | router.push | /add | sí |
| 77 | router.push | /meal | sí |
| 77 | router.push | /add | sí |
| 110 | router.push | /meal o /add según comida | sí |
| 171 | router.push | /add | sí |
| 223 | router.push | /scan | sí |
| 231 | router.push | /voice | sí |
| 241 | router.push | /add | sí |

**app/(tabs)/plans.tsx** (7)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 81 | router.push | /plan-product | sí |
| 94 | router.push | /plan-product | sí |
| 98 | router.push | /plan-product | sí |
| 99 | router.push | /plan-product | sí |
| 100 | router.push | /plan-product | sí |
| 108 | router.push | /my-plan | sí |
| 122 | router.push | /guide | sí |

**app/(tabs)/progress.tsx** (11)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 208 | router.push | /weight | sí |
| 209 | router.push | /goals | sí |
| 323 | router.push | /month | sí |
| 324 | router.push | /consistency | sí |
| 325 | router.push | /habits | sí |
| 326 | router.push | /wins | sí |
| 327 | router.push | /supplements | sí |
| 328 | router.push | /workout | sí |
| 329 | router.push | /routines | sí |
| 334 | router.push | /measurements | sí |
| 342 | router.push | /progress-photos | sí |

**app/(tabs)/settings.tsx** (18)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 108 | openPage | navegador interno (web) | externo |
| 221 | router.replace | /onboarding | sí |
| 393 | router.push | /profile | sí |
| 397 | router.push | /privacy-info | sí |
| 426 | router.push | /profile | sí |
| 427 | router.push | /privacy-info | sí |
| 449 | router.push | /privacy-info | sí |
| 450 | router.push | /diagnostics | sí |
| 481 | router.push | /premium | sí |
| 491 | router.push | /profile | sí |
| 503 | router.push | /goals | sí |
| 506 | router.push | /weight | sí |
| 508 | router.push | /my-foods | sí |
| 515 | router.push | /reminders | sí |
| 682 | router.push | /new-phone | sí |
| 712 | router.push | /privacy-info | sí |
| 768 | openPage | navegador interno (web) | externo |
| 776 | router.push | /diagnostics | sí |

**app/(tabs)/today.tsx** (18)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 308 | router.push | /add | sí |
| 379 | router.push | /goals | sí |
| 415 | router.push | /saved-meals | sí |
| 424 | router.push | /what-to-eat | sí |
| 433 | router.push | /meal | sí |
| 456 | router.push | /guide | sí |
| 475 | router.push | /pending-photos | sí |
| 496 | router.push | /share | sí |
| 508 | router.push | /weight | sí |
| 515 | router.push | /supplements | sí |
| 533 | router.push | /reminders | sí |
| 552 | router.push | /reminders | sí |
| 574 | router.push | /workout | sí |
| 578 | router.push | /workout | sí |
| 581 | router.push | /workout | sí |
| 592 | router.push | /meal | sí |
| 594 | router.push | /habits | sí |
| 608 | router.push | /consistency | sí |

**app/(tabs)/training.tsx** (5)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 73 | router.push | tarjeta de Entrenar (ver §3) | sí |
| 131 | router.push | tarjeta de Entrenar (ver §3) | sí |
| 138 | router.push | /my-plan | sí |
| 138 | router.navigate | /plans | sí |
| 142 | router.push | /exercises | sí |

**app/_layout.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 94 | router.replace | / | sí |
| 165 | router.push | enlace de arranque guardado | sí |

**app/add.tsx** (14)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 239 | router.replace | /compare | sí |
| 243 | router.push | /food | sí |
| 280 | router.push | /custom-food | sí |
| 310 | router.dismissTo | /today (Tu día) | sí |
| 331 | router.push | /plate | sí |
| 335 | router.push | /scan | sí |
| 339 | router.push | /voice | sí |
| 340 | router.push | /photo | sí |
| 341 | router.push | /pending-photos | sí |
| 347 | router.push | /saved-meals | sí |
| 348 | router.push | /copy-meal | sí |
| 350 | router.push | /custom-food | sí |
| 353 | router.push | /recipe | sí |
| 709 | router.dismissTo | /today (Tu día) | sí |

**app/chat.tsx** (6)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 68 | router.replace | /plans (QA) · /premium (tienda) | sí |
| 495 | router.push | /settings | sí |
| 496 | Linking.openURL | WhatsApp / URL externa | externo |
| 497 | router.push | /checkin | sí |
| 507 | router.push | /plans (QA) · /premium (tienda) | sí |
| 508 | Linking.openSettings | Ajustes del teléfono | externo |

**app/checkin.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 67 | router.replace | /chat o /coach | sí |

**app/coach-send.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 123 | Linking.openURL | WhatsApp / URL externa | externo |
| 202 | router.push | /plans (QA) · /premium (tienda) | sí |
| 205 | router.replace | /coach | sí |

**app/compare.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 146 | router.replace | /add | sí |
| 147 | router.push | /food | sí |
| 148 | router.push | /food | sí |

**app/copy-meal.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 58 | router.dismissTo | /today (Tu día) | sí |

**app/custom-food.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 125 | router.replace | /food | sí |

**app/diagnostics.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 48 | Share.share | hoja de compartir | externo |

**app/exercise.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 64 | router.replace | /workout-exercise | sí |

**app/exercises.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 166 | router.push | /exercise | sí |

**app/food.tsx** (6)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 223 | router.dismissTo | /recipe | sí |
| 230 | router.dismissTo | /plate | sí |
| 248 | router.replace | /add | sí |
| 253 | router.dismissTo | /today (Tu día) | sí |
| 362 | router.push | /add | sí |
| 593 | openPage | navegador interno (web) | externo |

**app/goals.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 105 | router.push | /protein-split | sí |

**app/guide.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 465 | router.push | /exercises | sí |
| 619 | router.push | /exercise | sí |
| 704 | router.push | /workout-exercise | sí |

**app/index.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 44 | router.push | /log o /onboarding | sí |
| 47 | router.push | área o /onboarding | sí |
| 111 | router.push | /today | sí |

**app/intake.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 196 | router.replace | /coach | sí |
| 256 | router.push | /settings | sí |

**app/meal.tsx** (7)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 145 | router.push | /add | sí |
| 146 | router.push | /copy-meal | sí |
| 147 | router.push | /save-meal | sí |
| 150 | Linking.openURL | WhatsApp / URL externa | externo |
| 225 | router.push | /food | sí |
| 282 | router.push | /protein-split | sí |
| 287 | router.push | /protein-split | sí |

**app/my-foods.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 105 | router.push | /custom-food | sí |
| 106 | router.push | /recipe | sí |
| 139 | router.push | /recipe | sí |
| 153 | router.push | /custom-food | sí |

**app/my-plan.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 232 | router.push | /plan-product | sí |
| 319 | router.push | /workout-exercise | sí |
| 445 | router.push | /routines | sí |

**app/my-supplements.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 73 | router.replace | /supplements | sí |
| 82 | Share.share | hoja de compartir | externo |
| 114 | router.replace | /supplements | sí |
| 121 | router.push | /supplement | sí |

**app/new-phone.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 50 | router.push | paso de «Teléfono nuevo» | sí |

**app/onboarding.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 67 | router.replace | retorno saneado (/, área o /log) | sí |
| 76 | href | retorno saneado (/, área o /log) | sí |

**app/pending-photos.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 127 | Linking.openSettings | Ajustes del teléfono | externo |
| 173 | router.push | /add | sí |
| 181 | router.push | /photo | sí |

**app/photo.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 332 | router.dismissTo | /today (Tu día) | sí |

**app/plan-eligibility.tsx** (5)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 85 | router.push | /intake o /coach | sí |
| 86 | router.push | /guide | sí |
| 119 | router.push | /guide | sí |
| 236 | router.push | /settings | sí |
| 245 | router.push | /settings | sí |

**app/plan-product.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 152 | router.push | /plan-eligibility | sí |

**app/plate.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 44 | router.push | /add | sí |
| 55 | router.dismissTo | /today (Tu día) | sí |

**app/premium.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 224 | router.push | /redeem | sí |
| 231 | openPage | navegador interno (web) | externo |
| 232 | openPage | navegador interno (web) | externo |

**app/privacy-info.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 49 | openPage | navegador interno (web) | externo |
| 51 | openPage | navegador interno (web) | externo |

**app/recipe.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 131 | router.replace | /food | sí |
| 244 | router.push | /add | sí |

**app/records.tsx** (6)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 301 | Share.share | hoja de compartir | externo |
| 383 | router.push | /workout | sí |
| 462 | router.push | /workout-exercise | sí |
| 473 | router.push | /records-compare | sí |
| 474 | router.push | /routines | sí |
| 514 | router.push | /workout-exercise | sí |

**app/reminders.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 350 | Linking.openSettings | Ajustes del teléfono | externo |

**app/routine-run.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 207 | router.replace | /routines | sí |
| 221 | router.replace | /routines | sí |
| 257 | router.push | /workout-exercise | sí |

**app/routines.tsx** (6)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 139 | router.push | /routine-edit | sí |
| 142 | router.push | /routine-edit | sí |
| 158 | router.push | /my-plan | sí |
| 190 | router.push | /routine-edit | sí |
| 219 | router.push | /routine-run | sí |
| 221 | router.push | /routine-edit | sí |

**app/saved-meals.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 54 | router.dismissTo | /today (Tu día) | sí |

**app/scan.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 40 | router.replace | /food | sí |
| 67 | router.replace | /add | sí |
| 84 | Linking.openSettings | Ajustes del teléfono | externo |
| 121 | router.replace | /custom-food | sí |

**app/supplement.tsx** (7)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 89 | router.push | /supplement | sí |
| 152 | router.push | /my-supplements | sí |
| 176 | router.replace | /supplements | sí |
| 194 | router.replace | /supplements | sí |
| 221 | openPage | navegador interno (web) | externo |
| 234 | openPage | navegador interno (web) | externo |
| 424 | router.push | /coach | sí |

**app/supplements.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 37 | router.push | /supplement | sí |
| 68 | router.push | /supplement | sí |
| 199 | router.replace | / | sí |
| 250 | router.push | /my-supplements | sí |

**app/training-in-progress.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 39 | router.dismissTo | /(tabs)/training | sí |
| 51 | router.push | /workout-library | sí |

**app/voice.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 182 | router.dismissTo | /today (Tu día) | sí |

**app/what-to-eat.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 123 | router.push | /food | sí |
| 162 | router.push | /add | sí |

**app/workout-agenda.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 110 | router.push | /routines | sí |
| 115 | router.push | /routine-run | sí |

**app/workout-exercise.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 108 | router.replace | /workout-exercise | sí |
| 112 | router.navigate | /workout-map | sí |
| 113 | router.push | /workout-map | sí |
| 272 | router.push | /routines | sí |

**app/workout-library.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 142 | router.replace | /(tabs)/training | sí |
| 156 | router.push | /workout-map | sí |
| 210 | router.push | /workout-exercise | sí |

**app/workout-map.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 131 | router.replace | /workout | sí |
| 247 | router.push | /workout-exercise | sí |

**app/workout-tools.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 16 | router.push | /records-compare | sí |
| 17 | router.push | /records | sí |
| 18 | router.navigate | /progress | sí |

**app/workout.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 156 | router.push | /workout-map | sí |
| 316 | router.push | /workout-exercise | sí |
| 328 | router.push | /records | sí |
| 329 | router.push | /routines | sí |

**components/AdvancedTools.tsx** (4)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 70 | router.push | /weekly-review | sí |
| 73 | router.push | /fasting | sí |
| 79 | router.push | /protein-split | sí |
| 81 | router.push | /routines | sí |

**components/AppHeader.tsx** (3)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 43 | router.replace | / | sí |
| 55 | router.dismissTo | / | sí |
| 68 | router.push | /profile | sí |

**components/BackPhotoRow.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 38 | router.push | /workout-exercise | sí |

**components/ExerciseImage.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 99 | openPage | navegador interno (web) | externo |

**components/Galaxy.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 119 | router.push | /profile | sí |

**components/GlobalBottomNav.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 57 | router.navigate | pestaña (GLOBAL_TAB_PATHS) | sí |
| 58 | router.navigate | pestaña (GLOBAL_TAB_PATHS) | sí |

**components/LockedCard.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 20 | router.push | /premium | sí |

**components/MacrosLock.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 55 | router.push | /premium | sí |

**components/PlansBanner.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 33 | router.push | /plans | sí |

**components/TrainingRunBridgeLauncher.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 37 | router.push | /training-in-progress | sí |

**components/areaHeader.tsx** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 15 | router.push | /settings | sí |
| 51 | router.navigate | /today o /progress | sí |

**components/coachServicesEditorial.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 36 | router.replace | /coach | sí |

**components/formEditorial.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 56 | router.replace | /coach | sí |

**components/zoneDetailEditorial.tsx** (1)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 186 | router.push | /workout-exercise | sí |

**lib/chatPush.ts** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 52 | router.navigate | ruta del aviso tocado | sí |
| 69 | router.navigate | ruta del aviso tocado | sí |

**lib/retoTipTaps.ts** (2)

| Línea | Acción | Destino | ¿Existe? |
|---|---|---|---|
| 27 | router.navigate | ruta del aviso tocado | sí |
| 45 | router.navigate | ruta del aviso tocado | sí |
