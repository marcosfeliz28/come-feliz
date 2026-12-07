# Privacidad y legal · segunda ronda de revisión de las correcciones de Dot (7 dic 2026)

Revisión de solo lectura. La primera ronda está en `docs/revisiones-dot/2026-12-07-PRIVACIDAD-Y-CORRECCIONES.md`.

**Fuente.** Rama `origin/chatgpt/entrega-total` en `427ab7c4`, carpeta `docs/entregas-dot/2026-12-07/`. Commits revisados:
- `13f6f191`: 19b y su checklist.
- `2e60ee28`: adenda de borrado.
- `a1b591fb` y `f6ab0f8d`: legal consolidado.
- `3972b8a9`: textos de tienda por fase, en 19a.
- `4a14d1bf`: controles por fase del checklist.

**Código contrastado.** `wt/cand13`, commit `2212a1c4`. Entre la candidata 11 (`9fdedc7b`, que cita Dot) y la 13 solo cambian suplementos y dos frases de `src/i18n`: `git diff --stat` sin filtro da 30 ficheros. No hay cambios en servidor, cuentas, anuncios, compras, IA ni WhatsApp. Por eso la base que cita 19b sigue valiendo para privacidad.

**Decisiones de Marcos.** Se toman de `docs/SALA_CLAUDE_CHATGPT.md` (entrada del 7 dic, «Decisiones de Marcos sobre áreas y cobro») y del encargo de esta ronda.

Etiquetas: **[Dot]** = lo corrige Dot en el documento. **[código/Marcos]** = no es un fallo de Dot; lo cambia el código o lo decide Marcos.

## Veredictos

| Documento | Veredicto |
|---|---|
| `correcciones/CF-Correccion-19a.md`: ficha base | ACEPTADO, con 1 comprobación que falta en el checklist |
| `correcciones/CF-Correccion-19a.md`: «Módulos comerciales aprobados», textos por fase (`3972b8a9`) | ACEPTADO |
| `correcciones/CF-Correccion-19b.md` | **CORREGIR**: 1 cambio de redacción que no altera ninguna casilla |
| `correcciones/CF-Correccion-19b-Checklist.md` | ACEPTADO, con 2 añadidos menores |
| `correcciones/CF-19b-ADDENDUM-BORRADO.md` | ACEPTADO |
| `20-64-legal/P20-P64-LEGAL-CONSOLIDADO-ES-EN.md` | **CORREGIR**: título de Génesis, resumen de WhatsApp, §11 y detalles ES/EN |

No hay precios, importes ni porcentajes en ningún texto destinado a la tienda o a los textos legales. Los únicos «importe» o «precio» que aparecen dicen «la tienda muestra el importe», o son notas internas que piden no copiar precios.

No hay afirmaciones médicas. «Garantizar» solo aparece negado. No hay ninguna promesa de resultados.

---

## 1. Puntos CORREGIR de la primera ronda: estado

### 19b (formularios)

| Petición de la ronda 1 | Estado |
|---|---|
| Borrado sin cuenta vinculada (WhatsApp; caducidad 2–3 días, 45 días y 180 días) | ✅ 19b:9 y 19b:33 |
| Aclarar que «Borrar todos mis datos de este teléfono» no toca el servidor | ✅ 19b:33 |
| Explicar en el checklist por qué Anthropic se declara «Compartido: Sí» | ✅ Checklist, fila «IA, EXIF…» |
| El código de barras pasa antes por nuestro servidor (contador por IP de 48 h) | ✅ 19b:31. Coincide con `server/src/routes/products.ts` y con `RETENTION.attemptHours = 48` |
| Play: Salud y Nombre del resumen de WhatsApp, recopilados, no compartidos, opcionales | ✅ 19b:21-22 y 19b:27. Coincide con `src/app/coach-send.tsx:25` (`DEFAULT_INCLUDE`: nombre sí, peso no) |
| Token de Google: correo y nombre, y si son efímeros | ✅ 19b:22-23 y 19b:29, más la fila del checklist. Las casillas quedan **condicionadas** a la prueba del token (ver la línea final) |
| Apple: Coarse Location, Advertising Data y Product Interaction → Vinculado: Sí | ✅ 19b:42-44 |
| Apple: Performance Data → Vinculado: Sí; Crash Data → No | ✅ 19b:45-46 |
| Apple: Health por el resultado de la IA | ✅ 19b:50 |
| Apple: Contact Info → Name | ✅ 19b:51 |
| Variante futura: fotos de chequeo, PDF y versiones, formulario sin caducidad, dos coaches, asistente a través del servidor, push | ✅ 19b:60-67. Las retenciones coinciden con `server/src/lib/usage.ts:76-108`: texto 365 días, voz 90, PDF 90 y fotos de chequeo 90. El borrado coincide con `accounts.ts:293-303` y `planStore.ts:343-357` |
| Checklist: `EXPO_PUBLIC_PLANS_PREVIEW=1` y campos del token | ✅ Checklist, filas 1 y 2. Coincide con `src/config.ts:144`: `chat` depende de `=== '1'` |

### Legal 20/64

| Petición de la ronda 1 | Estado |
|---|---|
| P20 §6: nombrar a Génesis como destinataria | ✅ Aplicado, pero con el título antiguo (ver §3) |
| P20 §6: el asistente pasa descifrado por nuestro servidor, que no lo guarda | ✅ Líneas 68 y 180. Coincide con `server/src/lib/assistant.ts:106-115` (`redactPersonal`: correo, URL, teléfono, usuario y nombre; «best effort») |
| P20 §8: fotos de chequeo 90 días, PDF 90 días, formulario sin caducidad, versiones | ✅ Líneas 89-91 y 201-203 |
| P20 §11: «Borrar todos mis datos de este teléfono» no borra el servidor | ✅ Líneas 111 y 223 |
| Términos §1: Génesis y «No somos médicos ni nutricionistas» | ✅ Líneas 247 y 306, pero con el título antiguo |
| Términos EN: «Fitness and Transformation Coach» con mayúsculas | ✅ |
| Adenda de horario: no contradecir el resumen de WhatsApp | ✅ Líneas 376 y 380: «No envíes por WhatsApp respuestas del formulario de salud, fotos ni detalles médicos» |
| CF-64: fotos de chequeo con los dos coaches, 90 días y borrado con la cuenta; versiones borradas con el plan y la cuenta | ✅ Líneas 400-401 |

**Todos los CORREGIR de la ronda 1 están aplicados.** Lo que queda abajo es, sobre todo, nuevo: viene de las decisiones posteriores de Marcos o de la consolidación.

---

## 2. Decisiones de Marcos: reflejo en los documentos

| Decisión | 19a por fase | Términos ES/EN | Privacidad ES/EN | 19b + checklist |
|---|---|---|---|---|
| 10 productos: Retos de 28 días; Plan completo y Glúteos de 1, 2 y 3 meses; Solo rutina y Solo dieta de 1 mes | ✅ :38 y :48 | ✅ :260 y :319 («diez opciones») | No aplica | ✅ Control por fase |
| Macros básica gratis; Macros avanzada con 10 fotos IA | ✅ | ✅ §3 y §4 | No aplica | ✅ «no inferir renovación» |
| Rutina gratis por ahora | ✅ «hasta el lanzamiento de los programas de Marcos» | ✅ | No aplica | No aplica |
| La Versión completa va incluida y sin anuncios mientras haya un plan activo | ✅ | ✅ | ✅ §5 | ✅ Checklist: «repetir al vencer, restaurar y reembolsar» |
| Las sustancias de riesgo no se pueden marcar «Lo tomo» | ✅ :40 y :50 | ✅ §6 | No aplica | ✅ |
| Entrega en 2 días laborables, contando los feriados | ✅ | ✅ :262 y :321 | ✅ Puertas de publicación | No aplica |
| Horario L–V 9–18 y sáb 9–12, hora RD; domingo sin atención | ✅ | ✅ | No aplica | ✅ 19b:27 |
| Reembolsos: los decide la tienda | No aplica | ✅ :256 y :315 («no decidimos ni garantizamos devoluciones») | No aplica | No aplica |
| Pagos solo dentro de la app; WhatsApp no cotiza ni cobra | ✅ | ✅ | ✅ Adenda | ✅ |
| Ajuste del plan cada 28 días | ✅ | ✅ | No aplica | No aplica |
| Retos sin chat individual | No aplica | ✅ (estructura aprobada, §7 de `AUDITORIA-INDEPENDIENTE-AREAS-Y-COBRO.md`) | No aplica | No aplica |
| Los dos coaches con el título «Coach de fitness y de transformación» | ✅ 19a:38 y :48 | ❌ :247 y :306 | ❌ :68 y :180 | ❌ 19b:67 |
| «No somos médicos ni nutricionistas» | ✅ | ✅ | No aplica | No aplica |
| Sin precios | ✅ | ✅ | ✅ | ✅ |

---

## 3. Cambios pendientes por documento

### `CF-Correccion-19a.md` → ACEPTADO

- **Ficha base:** sin cambios respecto a la ronda 1. La descripción base solo presenta a Marcos en la sección Coach. Es correcto, porque esa sección de la app es la que se publica hoy.
- **Módulos por fase:** coinciden con las decisiones. Están marcados «No copiar al binario auditado». No llevan precios.
- **Comprobación que falta [Dot]:** sigue sin estar en el checklist de 19a la comprobación pendiente de la ronda 1. Las notas de versión y la descripción anuncian «biblioteca de ejercicios» y «explora ejercicios por zona muscular». Añadir esta línea: «Confirmar en el binario firmado que la biblioteca de ejercicios y el mapa por zona muscular se ven sin RepDB (`metro.store-stubs.js`); si no, quitar esas frases en ES y EN».
- **Opcional (coherencia EN):** 19a EN dice «not physicians or dietitians» y los Términos EN dicen «not doctors or nutritionists». Elegir una fórmula para los dos. La más fiel a la frase de Marcos es «We are not doctors or nutritionists».

### `CF-Correccion-19b.md` → CORREGIR (1 cambio)

1. **[Dot] 19b:67.** Cambiar «Génesis Vargas, coach» por «Génesis Vargas, Coach de fitness y de transformación». También vale «Marcos Feliz y Génesis Vargas, coaches de fitness y de transformación». Es una decisión nueva de Marcos y anula la redacción que pedí en la ronda 1, así que no es un error de Dot. No cambia ninguna casilla.
2. **Opcional:** en la cabecera, citar la candidata 13 (`2212a1c4`) junto a la 11. Desde la 11 no ha cambiado nada que afecte a privacidad.

Todas las casillas de Play y de Apple de la base son correctas para el binario de tienda actual. Las de Correo y Nombre siguen pendientes de la prueba del token de Google.

### `CF-Correccion-19b-Checklist.md` → ACEPTADO, con 2 añadidos [Dot]

1. En la fila «Variante futura y destinatarios», dentro del asistente, añadir: «comprobar también los datos del programa que `summarizeClient` envía a Anthropic: plan, días desde el último mensaje de cada parte, mensajes sin leer y etiquetas (`server/src/lib/assistant.ts:232-244`)».
2. En «Control por fase → Sustancias peligrosas», añadir: «**Hoy el código no lo cumple**. `src/app/supplement.tsx:108` dice "A risk-flagged entry can be marked too", y `<TakeToggle>` se pinta sin condición (`:453`, `:482`). Es bloqueo de publicación para Términos §6 y para el módulo de suplementos de 19a». Ver §4.1.

### `CF-19b-ADDENDUM-BORRADO.md` → ACEPTADO

Las tres afirmaciones son ciertas en la candidata 13:
- Única vía externa con número de pedido: `server/src/pages/legal.ts:459,488`.
- «Al desinstalar se borra» frente a las copias y transferencias del SO: `legal.ts:60,125` frente a `plugins/withBackupRules.js:1-12`.
- Revocación de Apple condicionada, con `appleTokenRevoked` aparte: `server/src/routes/account.ts:243-248`.

Los criterios de aceptación son correctos.

### `P20-P64-LEGAL-CONSOLIDADO-ES-EN.md` → CORREGIR [Dot]

1. **Título de Génesis.** Cambiarlo en cuatro sitios:
   - **Privacidad §6** (líneas 68 y 180): «Génesis Vargas, coach» pasa a ser «Génesis Vargas, Coach de fitness y de transformación». En EN: «Génesis Vargas, Fitness and Transformation Coach».
   - **Términos §1** (líneas 247 y 306): «Génesis Vargas es coach» y «Génesis Vargas is a coach» se sustituyen por «Marcos Feliz y Génesis Vargas son coaches de fitness y de transformación. No somos médicos ni nutricionistas.» En EN: «Marcos Feliz and Génesis Vargas are Fitness and Transformation Coaches. We are not doctors or nutritionists.»
2. **Resumen de WhatsApp (líneas 61 y 173).** Dice «Si está habilitada la opción separada de compartir… el coach lo recibe».
   - En el binario de tienda **está activo**: la pestaña Coach enlaza `/coach-send` sin ningún flag (`src/app/(tabs)/coach.tsx:111-122`). El destinatario es el WhatsApp de Come Feliz, que atiende Marcos (`BRAND.whatsappNumber`, `src/config.ts:14`).
   - 19b:27 ya lo trata como activo y con Marcos como destinatario, así que la política debe decir lo mismo. Texto ES: «Desde la pestaña Coach puedes enviar a Marcos Feliz un resumen de tu día o de tu semana: …». EN, igual.
   - Mantener «no sustituye al chat del plan».
   - En la adenda de horario (líneas 376 y 380), cambiar «Si tienes acceso por separado a compartir…» por «Si compartes voluntariamente un resumen por WhatsApp…».
3. **Resumen y §1 (líneas 23, 30, 135 y 142).** Dicen que el nombre de pila «se queda solo en tu teléfono». Añadir: «salvo que lo incluyas en un resumen que envíes por WhatsApp (sección 6)». Así queda coherente con 19b, que declara «Nombre» como recopilado.
4. **§11 (líneas 111 y 223).**
   - (a) «Los datos de tu dispositivo se borran al desinstalar la app» contradice la adenda de borrado del propio Dot y §1 (copias y transferencias del SO). Añadir: «…salvo lo que guarden las copias o transferencias del sistema descritas en la sección 1».
   - (b) A la lista de lo que se borra pidiéndolo por WhatsApp le faltan los **reportes de la foto con IA** (180 días), que 19b:33 sí incluye. Lista ES: «reportes de la foto con IA, registros de análisis, contadores, caché y hora de la última sesión». EN, igual.
5. **§6, asistente (líneas 68 y 180).** Tras «el coach puede incluir sus notas o etiquetas si las selecciona», añadir: «y, para los resúmenes, datos del programa como el nombre del plan, los días desde el último mensaje y los mensajes sin leer». Fuente: `assistant.ts:232-244`.
6. **Detalles ES/EN.**
   - §8, chat (línea 88 frente a 200): ES dice «el del coach» y EN «the coach’s computer». Usar «los equipos autorizados de los coaches» y «the coaches’ authorized devices», como en §6.
   - §8, fotos de chequeo y PDF (líneas 89 y 201): añadir «o con “Borrar mis datos del plan”». `planStore.ts:343-351` borra los ficheros del plan.
   - Puertas de publicación (línea 7): la frase «El plazo de entrega cuenta feriados de lunes a viernes, sin extender el horario de atención» no tiene equivalente en EN. Añadir: «Delivery counts Monday–Friday public holidays; support hours do not extend.»
7. **Puertas de publicación (línea 7).** Añadir: «el bloqueo de “Lo tomo” para sustancias peligrosas y el catálogo de 10 productos implementados en el binario». Hoy el código no tiene ninguna de las dos cosas (§4).
8. **Opcional, para hacerlo robusto.** §5 («La Versión completa incluida con un plan activo no muestra anuncios») y Términos §4 («Macros Avanzada incluye 10 análisis») están en presente, sin «cuando esté disponible». §3 sí lo dice. Anteponer «Cuando estén disponibles,» en ES y «When available,» en EN.

Todo lo demás del consolidado se mantiene: AdMob, IA, OFF, RevenueCat, cuenta, Cloudflare, retenciones de §8 y borrado de cuenta. Coincide con `usage.ts:76-161`, `accounts.ts:287-312` y `startup.ts:76` (AdMob solo si `!hasFeature(tier,'noAds')`).

---

## 4. Hallazgos en el código [código/Marcos]

No son de Dot. Bloquean la publicación de los textos de fase, no la entrada de los formularios base.

1. **«Lo tomo» en sustancias de riesgo.** `src/app/supplement.tsx:105-110` dice «A risk-flagged entry can be marked too: a doctor needs to see it». `<TakeToggle>` se pinta en todas las fichas (`:453`, `:482`). Va contra la decisión de Marcos y contra Términos §6 y 19a.
   - Hay que ocultar o desactivar el interruptor cuando `s.risk` existe y cubrir también los accesos alternativos.
   - Hay que decidir qué pasa con quien ya lo marcó. El checklist dice que no se borre nada por efecto secundario.
2. **Catálogo de planes.** El código sigue con el modelo antiguo:
   - `PLAN_STORE_PRODUCTS` (`src/config.ts:170-182`) tiene planes y glúteos de 4, 8, 12 y 16 semanas, y no tiene Solo rutina ni Solo dieta.
   - Los niveles son `basic`, `plus` y `coach`, con un paquete de 100 fotos (`src/config.ts:63-69`).
   - No existe todavía una asignación de 10 fotos con Macros avanzada, ni la Versión completa por plan activo: `noAds` solo depende del nivel `basic` (`src/lib/tiers.ts:9`).
   - Los textos lo presentan como futuro, así que pueden ir así. Pero no se pueden publicar ni copiar a la tienda hasta que el código cambie.
3. **Ficha de plan con `plansPreview` encendido.** El horario y el plazo ya están corregidos en `src/i18n/es.ts` y `en.ts` (cerrado el hallazgo 1 de la ronda 1). Pero el texto sigue diciendo «**Seguimiento por WhatsApp**», en ES y en EN. Las decisiones y todos los textos dicen que el seguimiento es por el chat de la app. Además, la línea no dice «hora de República Dominicana» ni «domingo sin atención».
4. Siguen abiertos desde la ronda 1:
   - La URL de producción está en `workers.dev` y el correo es el Gmail personal.
   - `/delete-account` no dice qué se conserva: análisis y contadores.
   - `server/src/pages/legal.ts` publica todavía la política antigua. Por ejemplo, el asistente «se envía a Anthropic» sin pasar por el servidor, y no aparece Génesis. Debe sustituirse por el consolidado cuando lo apruebe el abogado.

---

## Línea final

**Formularios de privacidad: sí, listos para introducirse en las consolas cuando existan las cuentas, con estas condiciones:**
- Solo las **respuestas de la base**, para el binario de tienda sin planes, chat ni push. La variante futura no se declara.
- Las dos filas condicionadas de Play se rellenan después de la prueba del token de Google (checklist, fila 2): «Dirección de correo» y la finalidad «Gestión de cuenta» de «Nombre».
- **Introducir no es enviar.** No se envían hasta cerrar en el binario firmado las filas «Pendiente» del checklist: variables EAS de `production`, AdMob/ATT, URL pública de borrado y prueba del borrado sin recibo.
- El único cambio pendiente en 19b (el título de Génesis) no cambia ninguna respuesta.
