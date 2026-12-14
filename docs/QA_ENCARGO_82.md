# QA encargo 82 — Claude PC, 13-dic-2026

Candidata 43b (`ebe4b91c`, `qa-c43b.apk` SHA-256 `6aa9601f…982443`, ver `QA_ENCARGO_81.md`) en el ZTE (`LZ0A56CODE3003563`), app QA `com.marcosfeliz.comefeliz.qa`. Sin créditos, sin despliegues, sin borrar datos, sin servidor real ni clientes reales. Evidencia en `assets/ui/qa/qa-encargo-82/` (SHA en `SHA256SUMS.txt`). Orden seguido: 1, 2, 3, 5, 4.

| Punto | Estado | Evidencia | Qué falta / quién |
|---|---|---|---|
| 1 Central en PC | **A medias.** `tsc` y pruebas: PASA. Abrir la Central con servidor local y capturas: **NO PROBADO** | `central/ca-tsc.log`, `central/vitest-central*.log` | UI con `wrangler dev` y capturas: PC (otra tanda) |
| 2 Deep links y Atrás | **Medido** (8 casos) | `zte/dl82.json`, `zte/dl_*_abre.png` | Arreglo lo decide Claude |
| 3 TalkBack real | **A medias.** Árbol de accesibilidad con TalkBack encendido: PASA; foco real por gestos y anuncio hablado del spinner: **NO PROBADO** | `zte/tree_*.json`, `zte/tb_supl_lista.json` | Oír el anuncio: Marcos o PC con audio |
| 5 Letra 1,3 y modo oscuro | **PASA** con observaciones | `zte/vis_*` | — |
| 4 Fichas con otra fuente | **A medias**: 3 fichas con discrepancias reales; `checkedAt` sigue en blanco | `central/fuentes-whey-82.md` | Revisión profesional / Claude |

## 1. Central (coach-app)

- **Dónde está el código.** El «mensaje a cada cliente en su chat» (`coach-app/src/broadcastSend.ts`, `server/test/central-broadcast-send.test.ts`) está en el commit `14f7c107`, que **no es ancestro de `dfd1bc59`** (la punta de la rama de Claude que leí); sí está en la c43 (`ebe4b91c`). Probé con la c43.
- `npx tsc --noEmit` en `coach-app/` (con `npm ci` en la raíz, `coach-app/` y `server/`): **exit 0** (`central/ca-tsc.log`).
- Pruebas (`npx vitest run` en `server/`: `central-broadcast-send`, `central-broadcasts`, `chat-e2e`): **57 de 57 pasan en 3 corridas seguidas**. La **primera corrida falló 1 prueba** mientras el PC compilaba Gradle y no guardé su salida (solo la cola); no pude reproducirlo en las 3 siguientes. Se cuenta como intermitente, causa NO determinada.
- Lo que las pruebas fijan (lectura de nombres de prueba, no de la interfaz): horario Santo Domingo abre 8:00 y cierra 20:00 (= último minuto 19:59; 23:00 UTC = 19:00 abierto, 12:00 UTC = 8:00 abierto, 11:59 UTC cerrado); tope **280 pasa, 281 no**, contando caracteres; envío en **tandas de 20 con 1 minuto entre tandas** (45 clientes = 3 tandas, 2 pausas); id fijo por anuncio y cliente; llave cambiada se salta; se detiene si cierra el horario entre tandas; reintento solo de los fallidos; ningún texto dice «garantizado».
- **NO PROBADO:** abrir la Central (Electron 45.5.0, copiado de `central2` sin descargar nada, `dist/` compilado) contra un `wrangler dev` local con D1 y chat encendido, y las capturas de cada pantalla. No lo hice: pide `wrangler dev`, migraciones locales, llaves de la Central, clientes inventados con plan y una sesión gráfica; no cabía en esta tanda. El motivo es de tiempo, no de bloqueo técnico.

## 2. Enlaces profundos y Atrás (c43b, `comefeliz-qa://supplement?id=…`)

«Frío» = app parada antes del enlace. «Caliente» = app ya abierta en Inicio. «Flecha» = botón Atrás de la pantalla; «sistema» = tecla Atrás.

| id | Arranque | Atrás | Atrás 1 | Atrás 2 | Atrás 3 |
|---|---|---|---|---|---|
| creatine (ficha) | frío | sistema | **Inicio** | sale de la app | — |
| creatine | frío | flecha | **lista de Suplementos** | Inicio | (sin flecha) |
| creatine | caliente | sistema | Inicio | sale de la app | — |
| creatine | caliente | flecha | Inicio | (sin flecha) | — |
| zzz («No encontramos ese suplemento.») | frío | sistema | Inicio | sale | — |
| zzz | frío | flecha | lista de Suplementos | Inicio | (sin flecha) |
| zzz | caliente | sistema | Inicio | sale | — |
| zzz | caliente | flecha | Inicio | (sin flecha) | — |

Hallazgos (solo medidos): (a) en frío, la **flecha** lleva a la lista de Suplementos y el **Atrás del sistema** salta directo a Inicio: los dos caminos no coinciden; (b) en caliente ambos van a Inicio; (c) la pantalla de «No encontrada» se comporta igual que la ficha. «Sale de la app» se decidió con `dumpsys window mCurrentFocus` (la app ya no tenía el foco). Gesto de Atrás por borde: no se probó.

## 3. TalkBack

TalkBack encendido por `settings` (`enabled_accessibility_services`, `accessibility_enabled`) solo durante la prueba y **apagado al final** (verificado: servicios `null`, `accessibility_enabled` 0). Mensaje de bienvenida de TalkBack visible sobre la pantalla.

- **Lo que sí medí:** el árbol de accesibilidad en cada posición de desplazamiento de **lista de Suplementos**, **ficha** (creatine) y **Mi plan** (demo). Resultado: **0 elementos pulsables sin etiqueta** en las tres (ver `tree_*.json`). El orden de lectura va: Atrás, título, aviso del coach, «Información general», «Mis suplementos», «Buscar ingrediente», «Lo más usado…», filas «Abrir ficha de …», categorías «Proteínas, 24 fichas, filtro», «Índice de ingredientes», «Nivel de evidencia». En la ficha: Atrás, categoría, nombre, términos, aviso, «Lo tomo», «Qué es», evidencia, fuentes «Abrir fuente: … · se abre en el navegador». En Mi plan: Atrás, título, aviso DEMO, plan, días y comidas.
- **Observaciones:** cada pantalla trae junto a «Atrás» un nodo con un glifo de la fuente de iconos (``) sin significado hablable; varios textos aparecen dos veces (etiqueta del padre y texto del hijo: «Mis suplementos», «Información general…»), lo normal es que TalkBack los lea juntos, pero **no lo oí**.
- **NO PROBADO:** el orden real de foco con gestos de barrido (mi intento de seguir el recuadro verde por capturas se perdió tras 2 pasos: el recuadro quedó en «Atrás» y no avanzó), las etiquetas tal como las pronuncia TalkBack y **si el spinner «Abriendo Suplementos…» se anuncia**: el spinner dura menos de 1 s con la c43 y no oí el audio. Hace falta una persona con el teléfono.
- Efecto lateral: durante unos barridos TalkBack abrió «Registrar por voz» (un campo con teclado); no escribí nada y salí con Atrás; sin datos nuevos.

## 5. Letra 1,3 y modo oscuro

`font_scale` 1,3 del sistema (restaurado a 1,0). Pantallas: Suplementos, ficha (creatina), Mi plan (demo) y Más (menú). Cada una arriba y desplazada una vez. Montajes: `zte/vis_letra13.png` (claro) y `zte/vis_oscuro_app_letra13.png` (oscuro con 1,3).

- **Letra 1,3 en claro:** sin texto cortado en las 4; los títulos y filas se parten en dos líneas con normalidad. **PASA.**
- **Modo oscuro (letra 1,3 también):** todo legible; fondo oscuro con texto claro, etiquetas de evidencia en salmón, enlaces subrayados. **PASA.** Observación visual: en la barra inferior los iconos de Macros, Ejercicios, Registrar y Planes se ven apagados (poco contraste) en oscuro; el texto de debajo sí se lee.
- El **modo noche del sistema no oscurece la app**: la app tiene su propio ajuste (Ajustes > Apariencia: Sistema / Claro / Oscuro) y estaba en **Claro**. Lo cambié a **Oscuro** para probar y lo devolví a **Claro** (verificado). Captura con noche del sistema y app en Claro: `zte/vis_oscuro_letra13.png` (se ve en claro).
- No probé la letra «Grande / Muy grande» propia de la app, solo la del sistema.
- El medidor QA tapa el borde inferior en las capturas (es de la build QA, no de la app).

## 4. Fichas con otra fuente (solo lectura web; `checkedAt` sin tocar)

Las 3 fichas «NO VERIFICADO» de la tanda 79 son **horse-chestnut, calcium-ascorbate y zinc-bisglycinate**. Las páginas del NIH ODS devolvieron 403 desde este PC y no se evadió; EFSA, EMA y NCCIH sí se leyeron. Detalle en `central/fuentes-whey-82.md`.

| Ficha | Dato de la ficha | Hallazgo con fuente leída | Estado |
|---|---|---|---|
| calcium-ascorbate | calcio hasta 1.500 mg/día | EFSA: UL de calcio adultos 2.500 mg/día; el IOM, 2.500 (19–50) y 2.000 (51+) solo por resumen de buscador. Ningún documento respalda 1.500 | **DIFIERE** (más estricto que las fuentes; no es riesgo de seguridad) |
| calcium-ascorbate | vitamina C hasta 2.000 mg | EFSA: «No adequate data to derive a UL»; 2.000 mg solo por buscador (ODS 403) | NO VERIFICADO |
| zinc-bisglycinate | 0,7 a 50 mg de zinc/día | EFSA (leído): UL adultos **25 mg/día**; NIH 40 mg solo por buscador | **DIFIERE: 50 mg es el doble del UL de la UE** |
| zinc-bisglycinate | RDA 11/8 mg; bisglicinato; cobre | solo por resumen de buscador / sin datos | NO VERIFICADO |
| horse-chestnut | extracto: 50 mg de escina | EMA (leída): 21 mg de glucósidos triterpénicos ×2/día; 50 mg de escina solo en nota al pie | PARCIAL |
| horse-chestnut | 0,3–5 g de semilla y 150 mg | EMA: «Not applicable» para la planta | NO VERIFICADO |
| horse-chestnut | embarazo/lactancia «consulta» | EMA: «not recommended»; NCCIH: se sabe poco | **DIFIERE** (la fuente es más fuerte) |
| horse-chestnut | semilla/corteza/hojas crudas | NCCIH: inseguros por vía oral | VERIFICADO |
| horse-chestnut | efectos (cefalea, mareo, estómago, comezón) | NCCIH y EMA | VERIFICADO |

El agente que buscó probó un `curl` con otro User-Agent que el sistema bloqueó y no repitió; no se evadió ningún bloqueo. Ninguna cifra se cambió en el repo.

## Estado del teléfono al terminar

C39 compras restaurada, Español, Claro, letra 1,0, noche «no», TalkBack apagado. Datos de la app: no se tocaron (sin conteos antes/después: NO PROBADO).
