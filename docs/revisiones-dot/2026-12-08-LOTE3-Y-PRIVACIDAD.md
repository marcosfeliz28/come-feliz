# Lote 3 de contenido y borradores de privacidad de Dot · revisión de Claude (8 dic 2026)

Revisión de solo lectura. Las entregas de Dot se han tratado como datos no verificados. Todo se ha contrastado con el código.

**Fuente revisada.** Rama `origin/chatgpt/entrega-total` en `20685dca`. El índice es `docs/entregas-dot/2026-12-08/lote-3/INDICE.md`.
- Siete de los ocho documentos coinciden byte a byte con el blob fijado en el índice.
- **L1-11** es la excepción: la punta añade la sección «Verificaciones adicionales de aceptación en iPhone firmado» (commit `20685dca`). Se revisó la versión de la punta.

**Código de referencia.** `wt/cand18` (candidata-18, `65185ba7`). Todas las referencias `archivo:línea` de este documento son de ese árbol.

**Decisiones de referencia.**
- Filas: `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md`.
- Decisiones fijas: `docs/paquete-codigo/AUDITORIA-440-CONTEXTO.md:19-52`.
- Decisiones DM-01…08 de Marcos: `docs/SALA_CLAUDE_CHATGPT.md:4106-4115`.

## Veredictos

| Entrega | Veredicto | Motivo principal |
|---|---|---|
| L3-20 · combos de temporada | **ACEPTADO** | Los 10 alimentos y las 11 porciones están en el catálogo con esos gramos. No hay combos duplicados. |
| L3-09 · fichas dominicanas y alternativas | **CORREGIR** (fichas: no integrar hasta que Marcos apruebe) | La aritmética de domplines cuadra. Las alternativas están calculadas solo sobre la guía de ejemplo, no sobre las plantillas de los retos. |
| L3-24 · pagar sin tarjeta de crédito | **CORREGIR** | Una sola frase nombra «App Store o Google Play» en las dos apps. Apple no acepta que la app de iPhone mencione otra plataforma. |
| L3-15 · ejemplos del chat vacío | **ACEPTADO** (con un retoque opcional) | Sin datos de salud, sin lenguaje médico, sin «garantizado». |
| L3-07 · plancha de fotos | **ACEPTADO** (con una actualización de estados) | Los hashes cuadran y el HTML no tiene scripts. Los estados de tres claves y de la retoma están desfasados. |
| L3-08 · proceso editorial | **ACEPTADO** | Encaja con la fila L3-08 y su nota de tres columnas. |
| L1-11 · privacidad, anuncios y edad | **CORREGIR** | Desajustes con el código: el resumen por WhatsApp, qué compras declara la 1.0, la variable del chat, las referencias de línea, el informe de anuncios en iOS y la clasificación G. |
| ADENDA 19b / 20 / 64 | **CORREGIR** | Hay cinco desajustes: el resumen por WhatsApp, la retención del PDF, el texto de reintento del borrado, el registro de la Central (falta) y el bloqueo de `es.ts:741`, que ya está resuelto. |

---

## 1. L3-20 · Combos de temporada · ACEPTADO

**Comprobación.** Se cotejaron los IDs y las porciones con `src/data/foods-latam.ts`.

| ID | Porción de L3-20 | Ficha en el catálogo |
|---|---|---|
| `do-moro-guandules` | 175 g | `foods-latam.ts:116`: «1 taza» 175 g ✅ |
| `do-pasteles-en-hoja` | 180 g | `:420`: «1 pastel» 180 g ✅ |
| `do-ensalada-rusa` | 120 g | `:526`: «1/2 taza» 120 g ✅ |
| `do-bacalao-guisado` | 150 g | `:301`: «1 porción» 150 g ✅ |
| `do-guineitos-hervidos` | 210 g | `:396`: «3 guineítos» 210 g ✅ |
| `do-habichuelas-con-dulce` | 125 g | `:542`: «1/2 taza» 125 g ✅ |
| `do-pica-pollo` | 110 g | `:202`: «1 presa (sin hueso)» 110 g ✅ |
| `do-tostones` | 110 g | `:335`: «5 tostones» 110 g ✅ |
| `do-pescado-frito` | 150 g | `:291`: «1 porción (parte comestible)» 150 g ✅ |
| `do-yaniqueque` | 80 g | `:452`: «1 yaniqueque» 80 g ✅ |

**Duplicados.**
- Los cuatro IDs nuevos no existen en `src/data/foodCombos.ts:21-145` (12 combos).
- Ningún combo nuevo repite el conjunto de alimentos y gramos de otro.
- `yuca-bacalao` (`foodCombos.ts:101-109`) se reutiliza, no se duplica.
- El bacalao del combo de Semana Santa usa la porción de 150 g, distinta de los 110 g de `yuca-bacalao`. Son platos distintos.

**Resolución en la app.** `src/lib/combos.ts:2,14` resuelve cada `foodId` solo contra `LOCAL_FOODS` (`foods-latam.ts`) y exige que los gramos sean una porción de la ficha (`combos.ts:27`). Ningún combo depende de `assets/data/generic-foods.db`.

**Kcal.** L3-20 no da kcal, solo IDs y gramos, así que no hay cifras que puedan contradecir el catálogo. La app calcula el total desde el catálogo (`comboTotals`, prueba en `src/lib/__tests__/foodCombos.test.ts:46-58`). Totales calculados desde `per100g`:

| Combo | kcal | P / C / G (g) |
|---|---|---|
| `nochebuena-moro-pastel-rusa` | 805 | 20,8 / 102,2 / 35,5 |
| `semana-santa-bacalao-guineitos-habichuelas` | 631 | 33,0 / 88,2 / 16,6 |
| `calle-pica-pollo-tostones` | 659 | 25,8 / 66,2 / 32,2 |
| `calle-pescado-frito-tostones-yaniqueque` | 944 | 41,8 / 95,4 / 43,8 |

**Notas menores (no bloquean).**
- Las líneas que cita Dot (catálogo en `96bd8d5e`) están dos líneas por debajo de las de cand18. Los IDs y los gramos son los mismos.
- La fila L3-20 pide «destacados en su temporada». Dot deja el calendario fuera del código. Integrar los combos ya cumple «hechos con alimentos del catálogo». Destacarlos por fecha es un cambio de código aparte y opcional.
- Se recomienda añadir `aliases` para la búsqueda (`foodCombos.ts:18`): `nochebuena`, `cena de navidad`, `semana santa`, `pica pollo con tostones`, `pescado con tostones`.

---

## 2. L3-09 · Fichas dominicanas y alternativas · CORREGIR

### 2.1 Domplines: estimación reproducible

La fórmula de Dot se recalculó con sus propias entradas. Por 100 g: `(16 × harina + 2 × huevo + 0,5 × mantequilla) / 30`, con los valores USDA FDC 168936, 171287 y 173430.

| | kcal | P | C | G | Fibra |
|---|---|---|---|---|---|
| Por 100 g (Claude) | 215,6 | 6,36 | 40,75 | 2,51 | 1,44 |
| Por 100 g (Dot) | 216 | 6,4 | 40,7 | 2,5 | 1,4 |
| Por 170,1 g (Claude) | 366,8 | 10,8 | 69,3 | 4,3 | 2,45 |
| Por 170,1 g (Dot) | 367 | 10,8 | 69,3 | 4,3 | 2,4 |

La aritmética cuadra y es reproducible. Quedan tres puntos abiertos.

1. **«1 taza de 6 oz».** Los 170,1 g suponen que las 6 oz de INABIE p. 101 son de **peso**. Si la receta usa una taza medidora de 6 oz **fluidas**, el peso servido cambia. Claude no ha reabierto el PDF de INABIE ni las fichas FDC (fuente citada, no reabierta): la estimación es reproducible, pero su origen no está comprobado aquí. Dot debe citar la frase literal de la p. 101 que dice «oz» de peso.
2. **Origen en la ficha.** Hace falta un campo `source` que diga «estimación de receta INABIE + USDA», no un `usda:` de un solo alimento. El catálogo hoy solo usa `usda:` y `cofid:` (`foods-latam.ts:370`). La ficha no debe llevar `sodium`, ni siquiera a cero; Dot ya lo indica.
3. **Prueba que hay que actualizar.** `src/lib/__tests__/dominicanSearch.test.ts:27-29` exige que «domplines» no encuentre nada. Al integrar la ficha, esa prueba cambia en el mismo commit.

**Veredicto de la ficha de domplines:** datos aceptables como **estimación**. **No integrar** hasta que Marcos apruebe la variante y la etiqueta «estimado», como dice la fila L3-09 y el propio Dot.

### 2.2 Yaroa, chenchén y lerenes

Correcto. Dot no da valores publicables y pide expresamente no importar las cifras de receta ni las de lerén crudo. **NO INTEGRAR** hasta tener datos del plato cocido.

Mientras tanto, `dominicanSearch.test.ts:28` ya impide que «chenchen» encuentre algo. Así debe seguir.

### 2.3 Alternativas para los retos: CORREGIR

Los cuatro alimentos y sus gramos son del catálogo, y las comparaciones se han recalculado:

| Original → alternativa | kcal; P/C/G de Dot | Claude |
|---|---|---|
| `fr-fresas` 100 g → `fr-lechosa` 70 g | 32; 0,7/7,7/0,3 → 30; 0,4/7,6/0,2 | 32; 0,7/7,7/0,3 → 30,1; 0,35/7,56/0,21 ✅ |
| `b-pavo-pechuga` 120 g → `b-pechuga-plancha` 115 g | 176; 36,1/0/2,5 → 190; 35,7/0/4,1 | 176,4; 36,1/0/2,5 → 189,8; 35,7/0/4,1 ✅ |
| `b-almendras` 20 g → `b-mani` 20 g | 116; 4,2/4,3/10,0 → 117; 4,9/4,3/9,9 | 115,8; 4,2/4,3/10,0 → 117,4; 4,9/4,3/9,9 ✅ |
| `b-salmon` 120 g → `b-tilapia` 105 g + `fr-aguacate` 90 g | 247; 26,5/0/14,9 → 242; 29,4/7,0/11,8 | 247,2; 26,5/0/14,9 → 242,4; 29,4/7,0/11,8 ✅ |

Las cifras son correctas, pero la base no es la buena. Hay que hacer cuatro cambios.

1. **Las porciones salen de la guía de ejemplo, no de los retos.** Las cuatro porciones originales son las de `src/lib/guideExample.ts:28,36,37,41`. Las plantillas de reto de la Central (`src/data/planTemplates/secado.es.json` y `aumento.es.json`, «ejemplo de 4 semanas» que Marcos adapta a cada cliente, `src/lib/planTemplates.ts:1-8`) tampoco son contenido final, pero son el punto de partida de los retos y no usan IDs: guardan el nombre y un texto «N g», con otros gramos:
   - **Secado:** Fresas 130–140 g; Almendras 10, 15 y 20 g; Pechuga de pavo asada 130–155 g; Salmón al horno 120, 130 y 145 g.
   - **Aumento:** Fresas 165–175 g; Almendras 10 y 20 g; Pechuga de pavo asada 160–185 g; Salmón al horno 160–175 g.

   **Cambio:** expresar cada alternativa como **regla proporcional** o calcularla por aparición en esas dos plantillas. Ejemplos de regla: lechosa = 0,70 × gramos de fresas; pechuga de pollo ≈ 0,96 × gramos de pavo; maní = mismos gramos que almendras. Además, la nota «Totales diarios aproximados» de cada día afectado (`secado.es.json`, campo `note` del día) debe seguir cuadrando, y su EN también.
2. **La guía tiene 28 días, no 21.** L3-09 dice «La guía pública en rama se identifica como ejemplo de 21 días». En cand18 tiene 28 (`guideExample.ts:18`, `GUIDE_DAYS = 28`). Corregir la frase.
3. **Faltan porciones de la guía.** Dot avisa del salmón de 110 g (`guideExample.ts:80`), pero no del pavo de 130 g (`:85`) ni de las almendras de 15 y 10 g (`:86`, `:100`). La regla proporcional del punto 1 lo resuelve.
4. **El maní.** `b-mani` (`foods-latam.ts:1334-1341`) tiene el alias «mani salado», pero sus valores son de maní sin sal (sodio 6 mg). La alternativa es válida tal como Dot la escribe: «sin sal añadida» y nunca con alergia al maní.

El texto de interfaz propuesto es correcto: «Si no lo consigues, revisa la alternativa. La porción puede ser distinta.» No integrar sin el visto bueno de Marcos, como pide la fila L3-09.

---

## 3. L3-24 · Pagar sin tarjeta de crédito · CORREGIR

Lo que está bien:
- No promete tarjetas regalo ni facturación por operador en RD.
- No menciona pagos fuera de la tienda.
- Remite al selector de pago de la tienda.

Esto cumple la frase de protección de la fila L3-24 (`DECISION-FINAL…:231`) y la decisión fija de compras solo dentro de la app (`AUDITORIA-440-CONTEXTO.md:10`).

**Cambio obligatorio: un texto por plataforma.** La frase única «revisa qué otros métodos acepta tu cuenta de App Store o Google Play» se mostraría también en iPhone. La norma 2.3.10 de Apple (comprobada hoy en la página oficial) dice: «don’t include names, icons, or imagery of other mobile platforms … in your app or metadata».

| Plataforma | ES | EN |
|---|---|---|
| iOS | «¿No tienes tarjeta de crédito? Al comprar, revisa qué otros métodos de pago acepta tu cuenta de Apple.» | “No credit card? At checkout, check which other payment methods your Apple Account accepts.” |
| Android | «¿No tienes tarjeta de crédito? Al comprar, revisa qué otros métodos de pago acepta tu cuenta de Google Play.» | “No credit card? At checkout, check which other payment methods your Google Play account accepts.” |

**Dónde va.** Solo junto a productos que se pueden comprar en la 1.0:
- Macros Avanzada y el paquete de 30 fotos tienen `published: true` (`src/lib/serviceCatalog.ts:94,99`).
- La Versión completa tiene `published: false` (`serviceCatalog.ts:97`). Si la pantalla «Versión completa» solo ofrece productos sin publicar, la línea no se muestra ahí. Esto sigue la regla del propio Dot de no poner llamadas a pagar por funciones apagadas.

La tabla «República Dominicana: no prometer un método sin comprobarlo» es una nota interna. No se copia a la app.

---

## 4. L3-15 · Ejemplos del chat vacío · ACEPTADO

- Las dos preguntas no tienen datos de salud, nombres ni métricas, ni lenguaje médico. No dicen «garantizado».
- La prueba `src/components/__tests__/chatPdfView.test.tsx:95` ya exige que no haya «garantiz» en los textos del chat.
- El estado vacío actual es `chat.empty` (`src/i18n/es.ts:817`).
- Las condiciones de visibilidad de Dot coinciden con el interruptor `FEATURES.chat` (`src/config.ts:172`): solo con el chat encendido y abierto, sin mensajes, y nunca en carga, error o apagado.

**Retoque opcional.** Hay planes «Solo dieta» sin rutina. Para que el ejemplo sirva a todas las líneas: «¿Dónde puedo ver el plan que me enviaste?» / “Where can I find the plan you sent me?”.

---

## 5. L3-07 y L3-08 · ACEPTADO

**L3-07.**
- Los SHA-256 de `L3-07-PLANCHA.html`, `L3-07-COMIDA.png`, `L3-07-EJERCICIO.png` y `L3-07-FUENTES.json` coinciden con los que declara Dot.
- El HTML no tiene `<script>` ni manejadores de eventos. Solo enlaza a blobs del repositorio.
- `L3-07-FUENTES.json` tiene las 23 piezas anunciadas.

**Actualización de estados (no bloquea).** Desde el dictamen de la sala (`57eaf683`):
- las dos claves del paso lateral están **aprobadas como claves**;
- la clave de enlace de «levantarse del piso» está **aprobada como referencia**;
- la retoma del dulce de leche está **aprobada**.

`L3-07-FUENTES.json` todavía dice «Clave estática en evaluación» y «Candidata; no equivale a aprobación». Hay que actualizar esos cuatro `status` en la próxima plancha.

**L3-08.** Proceso corto y coherente con la fila L3-08 (`DECISION-FINAL…:215`):
- nota de tres columnas («en código», «probado en el teléfono», «pendiente de cuentas»);
- no reabrir lo aprobado;
- «Pendiente» en lugar de celdas vacías.

Se aplica desde la candidata-19.

---

## 6. L1-11 · Privacidad, anuncios y edad · CORREGIR

### 6.1 Lo que coincide con el código

| Punto | Código |
|---|---|
| **DM-08 = A: ATT se mantiene** | Plugin `expo-tracking-transparency` en `app.config.ts:224-230`; petición en `src/lib/ads.ts:77-88`, después de UMP (`ads.ts:120-122`); `NSPrivacyTracking: true` en `app.config.ts:74`. |
| **Sin ATT, anuncios no personalizados** | `ads.ts:60` (`nonPersonalized: !trackingAllowed`) y `src/components/AdBanner.tsx:31` (`requestNonPersonalizedAdsOnly`). Cambiar el permiso en Ajustes recarga el banner (`ads.ts:94-107`, llamado desde `src/lib/startup.ts:74`). |
| **Device ID y Advertising Data vinculados y usados para rastrear (Sí / Sí)** | Coherente con `NSPrivacyTracking: true` y con la decisión de la sala (`SALA…:4108`). Es correcto declarar el rastreo aunque haya usuarios que lo rechacen. |
| **AdMob solo en el nivel gratis** | `startup.ts:95-98`: `initAds()` solo si `!access.noAds`; los derechos guardados se cargan antes de `ready` (`src/store/app.ts:174,196`), así que quien ya compró no inicia el SDK al abrir. Matiz: si alguien compra con el SDK ya iniciado en esa sesión, el banner desaparece pero el SDK no se apaga hasta el próximo arranque; `legal.ts:83` («ni se inicia AdMob») es cierto desde el siguiente inicio. `AdBanner.tsx:19`: no se pinta con `noAds`. `noAds` en `src/lib/access.ts:47,59`. El banner solo está en Hoy y Progreso (`src/app/(tabs)/today.tsx:521`, `progress.tsx:349`). La app de QA no carga el módulo (`ads.ts:11-12,50`). |
| **RevenueCat se configura al arrancar, aunque no haya compra, si el binario lleva la clave** | `startup.ts:40-48` → `src/lib/purchases.ts:76-87` (`Purchases.configure`, con `appUserID` propio si existe). Sin `EXPO_PUBLIC_REVENUECAT_*_KEY` no se configura (`purchases.ts:77`); `eas.json:52-58` no la pone y la clave va como variable de EAS. Dot acierta al decir que «sin planes» no significa «sin SDK de compras». |
| **Foto IA: nuestro servidor → Anthropic** | Cliente: `src/app/photo.tsx:130` y `src/config.ts:101`. Servidor: `server/src/ai/analyze.ts:184,203`. Política: `server/src/pages/legal.ts:66`. |
| **Asistente de la Central: nombre retirado «en lo posible»** | `server/src/lib/assistant.ts:106-116` (`redactPersonal`, «Best effort, not a guarantee»). La ruta recibe `name` (`server/src/routes/assistant.ts:6-8,79`). |
| **Planes apagados en la 1.0** | `plansStore: false` (`src/config.ts:162`); `plansPreview: PREVIEW_BUILD` (`config.ts:108,156`); servidor `PLANS_ENABLED` y `CHAT_ENABLED` en `"false"` (`server/wrangler.jsonc:88-89`); el perfil `production` de `eas.json:52-58` no pone ninguna variable de vista previa ni de chat. |
| **Edad 18+** | `MIN_AGE = 18` (`src/lib/validate.ts:43`); casilla obligatoria en `src/components/ProfileForm.tsx:80,335-343`. |
| **Apps de salud de Google Play** | «Activity and Fitness» y «Nutrition and Weight Management» encajan con lo que hace la app. No hay función de dispositivo médico ni de diagnóstico. |
| **`maxAdContentRating` no está en el código** | Confirmado: `git grep maxAdContentRating\|setRequestConfiguration` no devuelve nada en `src/`. |

### 6.2 Desajustes que hay que corregir

1. **El resumen por WhatsApp no está «activo en la base prevista de 1.0».** Afecta a §1 (fila «Resumen voluntario por WhatsApp»), a §2 (fila «Nombre e información de salud») y a §3 (fila «Name y Health»).
   - Desde L2-16 (commit `e703f5c1`, 8 dic), solo puede **enviar** quien compró el escalón «Coach» retirado:
     - `src/app/coach-send.tsx:44` (`unlocked = access.legacyCoachWhatsApp`);
     - `coach-send.tsx:193-203`: sin ese escalón, se muestra «bloqueado» y «Ver planes», sin botón de WhatsApp;
     - `src/app/(tabs)/coach.tsx:52,123-133`;
     - `src/lib/access.ts:67`.
   - Ese escalón no se vende (`src/config.ts:78-85`, «RETIRED … Never requested, never offered»).
   - La política ya lo dice así (`server/src/pages/legal.ts:87`: «Si una compra anterior tuya lo incluía…»).
   - La revisión de ronda 2 (sobre cand13) lo daba por activo. Eso dejó de ser cierto con L2-16.
   - **Cambio:** describirlo como «solo para quien ya tenía el escalón Coach antiguo; en una instalación nueva de la 1.0 no se puede enviar». Para las consolas, mantener Nombre y Salud como declaración **conservadora**, porque el binario conserva la ruta, con la nota «solo escalón antiguo». Marcos puede decidir quitarla si confirma que no hay compradores de ese escalón. No hay ninguno publicado: `AUDITORIA-440-CONTEXTO.md:15-17`.
2. **Qué compras declara la 1.0.** En §1 Dot dice «declarables solo según lo habilitado» y en §3 «cuando el flujo esté disponible». La condición es correcta (sin clave de RevenueCat no hay SDK: `purchases.ts:77`; `AUDITORIA-440-CONTEXTO.md:10`), pero no dice cuál es el flujo.
   - **Cambio:** precisar que los productos de la 1.0 son Macros Avanzada y el paquete de 30 fotos (`serviceCatalog.ts:94,99`, `published: true`), no planes ni retos (`plansStore: false`). Historial de compras y User ID se declaran siempre que el binario de tienda lleve la clave de RevenueCat, aunque la persona no compre (el SDK se configura al arrancar).
3. **Variable del chat equivocada.** §1, fila «Chat, audios…», dice que hay que verificar que «`COME_FELIZ_CHAT` [esté] apagado».
   - El chat lo enciende `EXPO_PUBLIC_CHAT_ENABLED === '1'` (`src/config.ts:172`).
   - `COME_FELIZ_CHAT` solo añade el micrófono (`app.config.ts:35-39,90,196-208`).
   - El contenido de vista previa también se enciende con `EXPO_PUBLIC_PREVIEW_CONTENT` (`config.ts:108,116`), no solo con `EXPO_PUBLIC_PLANS_PREVIEW`.
   - **Cambio:** la lista de variables que deben estar apagadas en el binario de tienda es `EXPO_PUBLIC_CHAT_ENABLED`, `EXPO_PUBLIC_PLANS_PREVIEW`, `EXPO_PUBLIC_PREVIEW_CONTENT`, `EXPO_PUBLIC_INCLUDE_REPDB` y `COME_FELIZ_CHAT`. En el servidor: `CHAT_ENABLED` y `PLANS_ENABLED`.
4. **Referencias de línea desfasadas.** En cand18 son estas:

   | Dot cita | Correcto en cand18 |
   |---|---|
   | `src/config.ts:106,116,122,129` | `src/config.ts:108,116,156,162,172` |
   | `app.config.ts:36–39,90,191–199` | `app.config.ts:35-39,90,196-208` |
   | `server/wrangler.jsonc:87–88` | `server/wrangler.jsonc:88-89` |
   | `src/lib/startup.ts:69–72` (anuncios) | `src/lib/startup.ts:95-98` |
   | `src/lib/startup.ts:28–35` (compras) | `src/lib/startup.ts:40-48` |
   | `src/lib/ads.ts:119–130,192–195` | `src/lib/ads.ts:118-131,192-195` |
   | `app.config.ts:15–24,222–241` | `app.config.ts:15-25,224-243` |
   | `app.config.ts:64–74` | `app.config.ts:64-75` |
   | `src/app/(tabs)/coach.tsx:111–122` | `coach.tsx:113-133` |
   | `src/app/coach-send.tsx:25` (sigue valiendo para los campos: `DEFAULT_INCLUDE`, nombre sí y peso no) | añadir `coach-send.tsx:44,193-203` para quién puede enviar |

   La cabecera cita la candidata-16 (`44448566`). La base debe ser la candidata-18 (`65185ba7`).
5. **Informe de anuncios dentro de la app (iOS).** La sección nueva de la punta acierta, y se convierte en tarea de código.
   - `AdBanner.tsx:24-34` no ofrece ninguna forma de denunciar un anuncio. La norma 2.5.18 de Apple (comprobada hoy) pide «the ability for users to report any inappropriate or age-inappropriate ads» y que se pueda ver la información usada para segmentar el anuncio sin salir de la app.
   - **Cambio en L1-11:** no es solo «QA documenta el fallo». Es un **bloqueo de iOS con anuncios** hasta que Claude añada un enlace accesible «Reportar este anuncio», o hasta que se demuestre que la capa nativa de AdChoices lo cubre.
6. **Clasificación G de AdMob.** El texto es correcto: «pendiente, no afirmar que ya se aplicó». En código se puede hacer ya:
   - `setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.G })` antes de `initialize()` (`ads.ts:128`);
   - con una prueba que lo vigile.

   La consola sigue siendo tarea de Marcos.

### 6.3 Lo demás (sin cambios)

Se aceptan tal cual:
- la tabla de Play (AdMob, compras, foto IA conservadora como «compartida», búsqueda en Open Food Facts);
- la tabla de Apple (salvo los puntos 1 y 2 de arriba);
- las verificaciones de respaldo en iPhone (`src/lib/backupExclusion.ts` y `backupExclusionNative.ts` existen);
- la lista de «cambios que exigen revisar las declaraciones antes de activarlos».

---

## 7. ADENDA 19b / 20 / 64 · CORREGIR

### 7.1 Lo que coincide con las decisiones y el código

| Decisión | Texto de Dot | Código |
|---|---|---|
| **DM-01:** las dos coaches comparten la llave y leen todo | «Ambos están autorizados a consultar el chat, el formulario, las fotos de chequeo y los planes de todos los clientes… el acceso no se limita al coach asignado.» ✅ | `legal.ts:91,92`, `src/i18n/es.ts:812,2732`; migración `0024_central_audit.sql:8-9` («both coaches share one Central key») |
| **DM-02:** chat abierto 7 días después del plan | «mientras esté activo y durante los 7 días siguientes» ✅ | `src/lib/planPolicy.ts:11` (`CHAT_GRACE_DAYS = 7`), usado en `server/src/lib/chat.ts:10,135-140` |
| **DM-03:** formulario sin límite; se pide de nuevo pasados 6 meses | ✅ | `planPolicy.ts:13-19,26-33` (`INTAKE_REFRESH_MONTHS = 6`); `legal.ts:92` |
| **DM-04:** un grupo de WhatsApp por reto, con aviso | ✅ en el contenido | `es.ts:831-832` (`chat.planRetoText`, `chat.planRetoGroupWarning`); prueba en `chatPdfView.test.tsx:98-108` |
| **DM-06:** viernes desde las 18:00 o fin de semana → el lunes es el día 1, vence el martes | ✅ | `AUDITORIA-440-CONTEXTO.md:37-40` |
| **Asistente:** «intenta quitar nombre, correo y teléfono» | ✅, y más exacto que la política actual | `assistant.ts:106-116`. `legal.ts:91` dice «sin tu nombre ni tus datos de contacto»; conviene adoptar el «intenta» de Dot. |
| **Anuncios §5:** ATT, no personalizados, solo en el nivel con anuncios | ✅ | Igual que en 6.1 |

### 7.2 Desajustes que hay que corregir

1. **Resumen por WhatsApp** (fila 1 de la tabla 19b y el párrafo «Nombre y resumen voluntario»). Mismo problema que en L1-11 6.2.1: Dot lo presenta como disponible para todos («Desde la pestaña Coach puedes preparar un resumen… y decides si lo envías»), y en cand18 solo envía quien tenía el escalón Coach antiguo (`coach-send.tsx:44,193-203`).
   - **ES:** «Si una compra anterior tuya incluía el seguimiento por WhatsApp, desde la pestaña Coach puedes preparar un resumen de tu día o de tu semana con las fechas, calorías, macronutrientes, días registrados y agua. Puedes incluir tu nombre si lo escribiste y el peso si lo activas. Tú eliges los datos, revisas el texto y decides si lo envías desde tu cuenta de WhatsApp. El mensaje no pasa por nuestro servidor. Este resumen no sustituye al chat de un plan.»
   - **EN:** “If an earlier purchase of yours included WhatsApp follow-up, from the Coach tab you can prepare a daily or weekly summary with dates, calories, macronutrients, days logged and water. You can include your name if you entered it and your weight if you turn it on. You choose the data, review the message and decide whether to send it from your WhatsApp account. The message does not go through our server. This summary does not replace plan chat.”
   - Mantener «Tu nombre de pila es opcional y se queda en tu teléfono, salvo que lo incluyas en ese resumen».
2. **Retención del PDF del plan.** En «Control antes de aplicar», Dot dice que `usage.ts:103–106` muestra «constantes históricas» y pide «no recuperar la antigua regla “PDF 90 días” para el plan comprado». Las dos cosas son inexactas.
   - Las constantes están en vigor: `server/src/lib/usage.ts:105-114` (texto 365 días; voz 90; PDF del chat 90; fotos de chequeo 90).
   - El PDF del plan sigue `CHAT_GRACE_DAYS` **y** tiene un mínimo de 90 días desde la subida (`usage.ts:117-126,168-178`). Se borra solo cuando pasan las dos cosas: el servicio ha terminado hace más de 7 días y han pasado 90 días desde que se subió. Si el plan se retira, a 1 día (`usage.ts:170,174`).
   - `legal.ts:91,109` ya lo dice así.
   - **Cambio:** sustituir «como mínimo, durante el plan y ese período de chat» por:
     - **ES:** «El PDF de tu plan se guarda mientras el plan se prepara, está entregado, en curso o en pausa, y 7 días más después de su último día; después, a los 90 días de enviarlo, se borra.»
     - **EN:** “Your plan’s PDF is kept while the plan is being prepared, delivered, running or paused, and for 7 more days after its last day; after that, it is deleted once 90 days have passed since it was sent.”
   - Borrar la nota «constantes históricas».
3. **Texto de reintento de «Borrar todos mis datos de este teléfono» (§11).** No coincide con `es.ts:1468-1482`, `legal.ts:129` ni la implementación:
   - **(a) Solo sin cuenta vinculada.** El borrado en el servidor solo se hace sin cuenta vinculada (`es.ts:1469,1472`; `src/lib/pendingServerDelete.ts:7,15`). Con cuenta, se usa «Eliminar cuenta vinculada».
   - **(b) El aviso sale una vez.** No es un estado que se quede en Ajustes, sino una alerta al terminar el borrado (`src/app/(tabs)/settings.tsx:212-220`). El texto es `settings.wipeServerPending` (`es.ts:1482`).
   - **(c) Cuándo reintenta.** Al abrir la app y cada vez que vuelve a primer plano (`src/app/_layout.tsx:132-134`), con pausas crecientes.
   - **(d) Tiene fin.** Deja de intentarlo a los 30 días (`pendingServerDelete.ts:16,22`). Lo que quede se borra solo en sus plazos. Dot omite esa salvedad.
   - **(e) No hace falta escribir a soporte.** «Usa el canal de soporte publicado» contradice `legal.ts:129` («No hace falta escribirnos ni enviar un recibo»).
   - **(f) La URL ya existe.** El marcador «[URL PÚBLICA DE ELIMINACIÓN]» es `/delete-account` (`src/config.ts:57`).

   **Texto de reemplazo:**
   - **ES:** «“Borrar todos mis datos de este teléfono” borra los datos de la app en este teléfono. Si no tienes cuenta vinculada, también borra lo que nuestro servidor guarda de ese teléfono. Si en ese momento no hay conexión o el servidor no responde, los datos del teléfono se borran igual, la app te avisa y vuelve a intentar sola la parte del servidor cuando la abres con conexión; lo que no se llegue a borrar se borra solo en sus plazos (apartado 8). No hace falta escribirnos. Desinstalar la app no borra las copias o transferencias del sistema, las copias que exportaste ni los datos del servidor. Si vinculaste una cuenta, se borra aparte con Ajustes → “Eliminar cuenta vinculada” o en https://come-feliz-server.marcosfeliz.workers.dev/delete-account (o la URL definitiva que se publique; `src/config.ts:57`, `eas.json:55`).»
   - **EN:** “‘Delete all my data from this phone’ deletes the app’s data on this phone. If you have no linked account, it also deletes what our server keeps for that phone. If there is no connection at that moment or the server does not answer, the phone’s data is deleted anyway, the app tells you and retries the server part by itself when you open it with a connection; whatever cannot be deleted is deleted on its own schedule (section 8). You don’t need to write to us. Uninstalling does not delete system backups or transfers, copies you exported, or server data. If you linked an account, it is deleted separately in Settings → ‘Delete linked account’ or at https://come-feliz-server.marcosfeliz.workers.dev/delete-account (or the final published URL).”
4. **Falta la retención del registro de la Central.** La adenda no lo menciona.
   - El registro `central_audit` solo admite inserciones (migración `server/migrations/0024_central_audit.sql:11-12,31-34`). No tiene contenido.
   - Se borra **solo al eliminar la cuenta vinculada** (`server/src/lib/accounts.ts:305`). No está en la limpieza diaria de `usage.ts` ni lo toca «Borrar mis datos del plan» (`server/src/lib/planStore.ts:478`).
   - Las filas del cupo semanal no son de ningún cliente y no caducan.
   - **Añadir** a la lista de plazos (§8), igual que `legal.ts:111,202`:
     - **ES:** «Registro de lo que hizo el coach con tu plan (entregado o no viable, qué coach lo atiende y cada versión nueva, con su fecha; sin contenido): mientras exista tu cuenta vinculada; se borra al eliminarla.»
     - **EN:** “Record of what the coach did with your plan (delivered or not viable, which coach attends it and each new version, with its date; no content): as long as your linked account exists; deleted when you delete it.”
5. **El bloqueo de `es.ts:741` ya está resuelto.** El texto «solo tú y {{coach}}… Ni Come Feliz ni nadie más» era de `96bd8d5e`. En cand18, `chat.private` (`src/i18n/es.ts:812`) dice: «Cifrado de extremo a extremo: lo pueden leer tú y los dos coaches del equipo (Marcos Feliz y Génesis Vargas), para darte soporte. El servidor de Come Feliz no puede leerlo.»
   - **Cambio:** retirar el bloqueo.
   - La frase sobre el asistente que propone Dot se puede añadir como mejora opcional, no como requisito.
6. **Grupo de WhatsApp del reto (matiz).** Para alinearlo con la app (`es.ts:831-832`):
   - «Cada reto nuevo tiene un grupo» → «Cada edición del reto tiene su propio grupo de WhatsApp».
   - «No compartas datos de salud ni fotos» → «No compartas en el grupo datos de salud ni fotos tuyas: eso va por la app».
   - `legal.ts` no menciona el grupo todavía. Esta cláusula falta en los términos.

Lo demás de la adenda se acepta: título y roles, horario y entrega con DM-06, alcance del asistente, «no copiar 7 días como plazo de borrado» y no rellenar consolas.

---

## 8. Lo que Claude puede integrar ya en la app

1. **L3-20:** los cuatro combos en `src/data/foodCombos.ts`, con los alias sugeridos, y su caso en `src/lib/__tests__/foodCombos.test.ts`. El destacado por temporada queda aparte y es opcional.
2. **L3-15:** las claves `chat.emptyExampleRoutine` (o «plan») y `chat.emptyExampleSchedule`, ES/EN, que solo se ven con `FEATURES.chat` encendido y el chat vacío. En tienda no aparecen mientras el chat siga apagado.
3. **L3-24 corregido:** una línea por plataforma (iOS: Apple; Android: Google Play), solo junto a productos con `published: true`.
4. **AdMob G en código:** `setRequestConfiguration({ maxAdContentRating: G })` antes de `initialize()` en `src/lib/ads.ts:128`, con una prueba.
5. **Política (`server/src/pages/legal.ts`), ES y EN:**
   - el asistente con «intenta quitar» en lugar de «sin tu nombre» (`legal.ts:91,182`);
   - la cláusula del grupo de WhatsApp por edición del reto, con el aviso, en términos.

   La retención del PDF, el registro de la Central y el texto de borrado **ya están bien** en `legal.ts`. No hay que tocarlos.
6. **iOS con anuncios:** un enlace accesible «Reportar este anuncio» junto al banner (norma 2.5.18), o comprobar en un iPhone firmado que AdChoices lo cubre. Es un bloqueo antes de distribuir anuncios en iOS.

**No integrar todavía:**
- **L3-09:** ficha de domplines (espera la aprobación de Marcos y la cita literal de «6 oz»); yaroa, chenchén y lerenes (sin datos del plato cocido); alternativas de los retos (rehacer sobre las plantillas `secado` y `aumento` de la Central y esperar a Marcos).
- **L1-11:** formularios de Play Console, App Store Connect y AdMob. Esperan las cuentas, el binario firmado y las correcciones de 6.2.
- **ADENDA:** cláusulas de planes, chat y chequeo. Solo cuando se encienda la venta (puerta 1B).
