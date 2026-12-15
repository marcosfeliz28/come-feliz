# Dictamen del cotejo de Dot (ChatGPT) · 15-dic-2026 · BORRADOR

**Veredicto: ACEPTADO CON OBSERVACIONES.** Se devuelven cinco piezas (195, 233, 42, 139 y la columna de código de la sección C) y se descartan los dos parches.

Entrega auditada: `origin/chatgpt/visual`, `docs/revisiones-dot/2026-12-15-COTEJO-Y-RESUELTO.md` en `14a356ce` (cabeza de la rama; incluye `1aa6ceda`, la corrección del 304 en `faa9a0c2` y la adenda). Los tres commits solo tocan ese archivo. Auditoría de solo lectura: no se editó la app, no se desplegó, no se tocó Cloudflare. Hice lecturas GET públicas de `comefeliz.app` y `api.comefeliz.app` a las ~17:00 UTC.

## Causa de fondo (no es culpa de Dot)

Dot trabajó sobre `c07b578c`, la rama de documentos. El código del producto es la candidata 51 (`c532683c`, rama local `wt/cand11`), y **ese commit no está en ningún remoto** (`git branch -r --contains c532683c` no devuelve nada). Solo existe como cadena de bundles dentro de `assets/ui/qa/`. Además, el encargo decía «las rutas de abajo son de esa rama», y no es cierto para `src/data/higgsfieldSelection.ts` ni para el resto del código de candidatas.

Dot lo declaró con honradez en la línea 7 y en la adenda. La consecuencia es que todo lo que afirma «leyendo código» describe un árbol viejo. No encontré datos inventados.

**Corrección previa que le toca a Claude:** subir `c532683c` como rama de solo lectura (por ejemplo `origin/candidata-51`) y corregir la línea 3 del encargo. Sin una rama (o un bundle completo que no dependa de otros) Dot no puede rehacer las partes de código.

## 1. Cobertura

Los 42 puntos tienen fila y línea de cierre. Faltan o quedan cortos:

| Pedido | Qué falta |
|---|---|
| A · 136, 157, 177, 179: «confirma que siguen en el código de la c51» | No confirmado (sin acceso). Lo confirmo yo en c51: `src/lib/goalHistory.ts:55` y `:68`; `src/lib/guideProgress.ts:82` y `src/app/guide.tsx:369`, `:858`, `:887`; `src/lib/newPhone.ts:23` y `:33`, usado en `src/app/(tabs)/settings.tsx:106`; `src/i18n/__tests__/resultTitles.test.ts:10-12`. |
| A · «Muy grande» en el OUKITEL: ¿1,3 o 2,0? | Dot respondió «no demostrable» con lo que tenía; quedó caducado. Ya está resuelto en el dictamen 86b (punto 10): son ajustes distintos con el mismo recorte, byte a byte. La prueba de 4 perfiles sobra en esa parte; además mide el rótulo «Diferencia», que no escala con la letra (`CompareCard.tsx:117`), así que no sirve de medida. |
| B · 110 | La prueba que redacta es la de congelación. El punto 110 del registro es el toque que se pierde **tras desplazar** la lista (dictamen 86b). Falta esa prueba; ya está en el encargo 87, punto 2. |
| C · fichas con pasos numerados y «dónde está en el código» | Los pasos van en una frase por celda, sin numerar. El código citado es el de c07 (ver punto 2). |
| C · «qué cambia en la web pública» | No lo dice. Según `docs/PLAN-DESPLIEGUE-2026-12-14.md`: `privacidad@comefeliz.app`, la línea de copias de 14 días y el aviso de copias de seguridad en el borrado. |
| D · texto fusionado de 9/25/216/218/10 | Solo hay una fila de tabla. No hay texto listo para pegar. |
| D · 42, maqueta | «No encontrada», sin fecha de entrega. |
| D · 138, «incluye archivos de datos y JSON» | No menciona los 13 `checkedAt` de `assets/ui/qa/sesion2-copy-nutricionista-2026-11-28/fuentes/acceso-citas-2026-11-28.json`. Son comprobaciones de acceso, no revisión editorial, pero había que nombrarlas. |

## 2. Verificación por muestreo (22 afirmaciones)

**Verificadas (13):**
1. Árbol `2671f883…` de c07 y blob `28f1a836…` del encargo: exactos.
2. `ENCARGO_PC.md` líneas 1519 y 1540 (mismo archivo para 1,3 y «Muy grande») y 1273 y 1280: correctas.
3. `QA_ENCARGO_63.md` (blob `f955891f`, líneas 25-28): visor con TalkBack, 6 nodos. Correcto.
4. `QA_ENCARGO_65.md` líneas 10-16 y 23-25: contenido correcto.
5. `QA_ENCARGO_75.md` (blob `d662a321`, línea 6): «Isquiotibiales» PASA. Correcto.
6. `QA_52_GALERIA.md` (blob `2b1a38f4`): 69 rutas, 66 con captura, 3 protegidas, 475 capturas. Correcto.
7. QA86: blob `ccb114d0` (49 + 4 + 5) y blob `5116cb8e` (52 + Plancha + 5). Correcto, y su lectura «53 con botón, 52 concluyentes, no escribir 53 aprobados» es la buena.
8. `zte_movimiento_fino.json` y `ou_fichas5.json` existen en `qa-encargo-86/`.
9. SHA de la c21 `0b60d178…d64b`: existe y coincide con `assets/ui/qa/candidata-21/LEEME.md`.
10. `supplements.ts:484` y `:505` con `localeCompare` en c07: correcto.
11. P138: blob `2534441e`, 14 discrepancias con los mismos veredictos. Catálogo: 512 ids únicos, 0 con `checkedAt`, también en c51. Los 40 ids existen.
12. Solo falta la migración 0025: `docs/DESPLIEGUE-HECHO-2026-12-09.md` línea 13 dice que 0019 a 0024 ya están aplicadas (24 registradas). No lo comprobé en Cloudflare.
13. `comefeliz.app` y `www`: HTTP 200 con el titular «Come lo tuyo.»; las cuatro rutas legales redirigen a `api.comefeliz.app` y dan 200. Lo reproduje.

**Basadas en c07, no valen para el producto (8):**

| Afirmación de Dot | Realidad en c51 (`c532683c`) |
|---|---|
| 110: el código «aún usa `localeCompare`» | Ya está arreglado: `src/lib/supplements.ts:765` (`compareKeys`), `:781-782`, `:803`, con su prueba `supplementCompareKeys.test.ts`. |
| 42: «Explorar suplementos» llama a `goBack` (`supplement.tsx:213`) | Cambiado en `837fc050` (13-dic, QA 79): `src/app/supplement.tsx:421` usa `router.navigate('/supplements')`. El commit no trae prueba de esa pantalla (solo `mySupplements.test.tsx`) y no hay QA posterior: **cambiado, sin probar**. |
| 157: «completar día 21», «reto de 21 días» | El reto es de 28 días: `src/lib/guideExample.ts:18` (`GUIDE_DAYS = 28`; en c07 era 21). La prueba debe completar el día 28. |
| 139: `es.ts:2653` dice «cada 21 días» | `src/i18n/es.ts:3305` y `:3339` dicen «cada 28 días». No hay discrepancia. |
| 195: 54 de 64 ejercicios muestran solo la pesa (no lo verifiqué ni en c07) | `src/lib/__tests__/exerciseThumb.test.ts:45` exige foto en todas las filas de la lista; solo exceptúa las que esperan su par de fotos de Dot. La lista de 54 ids no describe la app. |
| 233: 4 curls, miniaturas `-inicio.webp` y `-final.webp` | Hay más curls (`cf-sw15-cable-curl`, `cf-sw15-concentration-curl`, entre otros) y las miniaturas son `assets/exercises/higgsfield-selection/<id>-thumb.webp`. |
| C: 117, 131, 155, 156 «implementación no encontrada»; 258 «0025 no existe» | Existen: `src/lib/planDelivery.ts:19` y `:71`, `src/lib/planRenewal.ts` y `src/app/my-plan.tsx:22` y `:62`, `src/lib/planNotices.ts`, `resetsAt` en `src/app/plan-eligibility.tsx` y `server/src/lib/planCapacity.ts`, `server/migrations/0025_alert_state.sql`, `server/src/lib/alerts.ts`. |
| 138: «los tipos no declaran `checkedAt`» | El modelo lo admite y la ficha lo muestra: `src/app/supplement.tsx:413`. |

**Caducadas después de su base (1):** los textos de 221 y 252 (ver punto 5).

**Errores reales (1, menor):** blob de `QA_ENCARGO_65.md` escrito `fc7fb8bf`; es `fc7fb8fb`.

**No comprobable por mí:** la adenda «35 de 35 pruebas PASA». Las tres suites existen en c07 con esos blobs. Mi conteo estático de casos da 5, 8 y 22 (Dot dice 5, 9 y 21); el total coincide en 35. No las reejecuté. En cualquier caso acreditan c07, no c51.

Nota de coherencia: 195 y 233 se contradicen entre sí dentro del mismo informe (los cuatro curls figuran como «solo pesa» y a la vez con dos miniaturas).

## 3. Parches

Ninguno toca lo prohibido (barra inferior, `typography.tsx`, RepDB, los 5 provisionales). Solo afectan a `src/lib/supplements.ts` y `src/app/supplement.tsx`. **No se aplica ninguno:**

- **110:** redundante. c51 ya trae la solución, con caché de claves, que es mejor que la propuesta. El diff tampoco es aplicable: los `@@` no llevan números de línea.
- **42:** no aplica tal cual. Las líneas de contexto (`goBack` en la 59 y la 213) no existen en c51, que ya usa `router.navigate('/supplements')` en la 421. No comprobé si `navigate` reutiliza la lista o apila otra en expo-router 57; el resto de c51 vuelve a pantallas existentes con `router.dismissTo` (por ejemplo `addSession.test.tsx:137`). Queda así: si la PC reproduce la lista duplicada en c51, la alternativa de Dot (`router.dismissTo('/supplements')` en la línea 421) es el arreglo candidato.

## 4. Lista de despliegue

- **Migraciones: correcto.** Solo queda 0025; 0019 a 0024 se aplicaron el 9-dic. La premisa «0019 a 0025 pendientes» no es la vigente. 0025 solo crea `alert_state` (`CREATE TABLE IF NOT EXISTS`).
- **Vuelta atrás: incluida** (`wrangler rollback`, no borrar `alert_state`, Time Travel y R2 como respaldo).
- **Faltas a corregir antes de usarla:**
  1. Pide «resolver el SHA completo», que es lo correcto, pero no lo da. El plan fija la candidata 48 (`98b6d405`); `git diff 98b6d405 c532683c -- server` sale vacío, así que el servidor de c51 es el mismo. Debe constar el SHA completo y que nunca se despliega desde la rama de documentos (c07 solo llega a 0019 y no tiene alertas). Es el riesgo principal.
  2. Sin comandos exactos. Están en `docs/PLAN-DESPLIEGUE-2026-12-14.md` líneas 12-13.
  3. Sin puerta previa: `wrangler d1 migrations list come-feliz --remote` debe mostrar solo 0025; si muestra otra cosa, parar.
  4. Sin marcadores de comprobación. Línea base de hoy en `api.comefeliz.app`: `privacidad@comefeliz.app` aparece 0 veces en las cuatro rutas. Tras desplegar debe aparecer, junto con la línea de 14 días y el aviso de copias en `/delete-account`.
  5. El «fallo sintético» en producción no dice cómo se fuerza. Debe quedar escrito el método, y hacerse con `wrangler dev --remote` como indica el plan.
  6. Restaurar con Time Travel borra lo escrito después del punto anotado. Dot dice «detener escrituras», pero no avisa de la pérdida. Debe constar como último recurso y con decisión de Marcos.
  7. No recuerda que la app de las tiendas sigue apuntando a `workers.dev`.
- Añade bien `/support` a la comprobación, que el plan original no traía.
- Nada peligroso por acción propia: no ejecutó nada.

## 5. Textos nuevos del registro

| Punto | Texto de Dot | Dictamen |
|---|---|---|
| 221 | «…Falta qa-encargo-86b con los puntos 1–10.» | **Caducado.** El 86b llegó (`a9a7b888`) y se dictaminó en `45ed8511` (16:43 UTC), dos minutos después de la adenda de Dot. |
| 252 | «…Sigue pendiente QA86b…» | **Caducado**, mismo motivo. |
| 238 | «Nemotron queda en pausa…» | Veraz. Aplicable tal cual. |
| 304 | Portada en línea, HTTP 200 a las 11:20 RD | Veraz y al día: sabe que la web es `comefeliz.app` y que está publicada. Dos defectos: pasa de 3 líneas y dice «rutas legales NO PROBADAS», cuando su propia adenda las probó (200, vía `api.comefeliz.app`). No dice de qué rama sale lo servido. |

Textos corregidos que propongo:

- **221:** «La PC llegó al encargo 86b (15-dic): aceptado con observaciones, 7 de 10 puntos hechos y 3 parciales (Central, guiones y pendientes del 85). Sigue el encargo 87.»
- **252:** «Seguimiento al día hasta el QA86b. Quedan para el encargo 87: congelación con fotogramas, toque tras desplazar (110), llave cambiada real y conteos C46→C51.»
- **304:** «La web es comefeliz.app. La portada está en línea desde el 15-dic (HTTP 200 en raíz y www). Las páginas legales las sirve `api.comefeliz.app` con el texto anterior al despliegue pendiente.»

El 304 tiene un cabo que resuelve Claude, no Marcos: `ESTADO-PUBLICACION.md` (rama `claude/web-comefeliz`, ~14:00 UTC) decía «nada es público» y la orden era no publicar la portada `4e1c3636` sin aprobación. Hay que anotar qué versión se publicó y con qué orden. Dato: el HTML servido hoy (SHA-256 `f1978669…0f4e`) no coincide con `assets/web-comefeliz/publicacion/index.html` de `chatgpt/visual` (`dba32a5a…8830`); no identifiqué su origen.

Aviso: `docs/registro/puntos.json` llega al punto 193. Busqué en `docs/` de esta rama y no encontré dónde viven los puntos 195 a 304; no pude cotejar el texto viejo de 221, 238, 252 y 304.

## 6. Lo pedido a Marcos

**Pedido a Marcos y que puede resolver Claude:**
- «Qué pieza se cuenta dos veces» (8 + 6 + 4 = 18 frente a 17). Las cifras vienen así en el encargo y Dot detectó bien que no suman. Se resuelve con el inventario de videos, no con Marcos.
- 304: SHA servido y correspondencia con la rama. Dot lo asigna bien a Claude.
- 139: la «discrepancia 21/28» no existe en c51; no hay nada que preguntar.

**Bien pedido a Marcos:** autorizar hasta 50 créditos (10 piezas × 5; la tarifa de 5 no la pude contrastar con ningún documento), cuál curl está mal (233), mantener o reanudar Nemotron (238), autorizar 0025 y el despliegue (100), cuentas regionales para 158, y quién hace la revisión profesional de las 40 fichas (138).

**Sin pedir y depende de Marcos:**
- La decisión de los 5 videos provisionales: lo menciona, pero no formula la pregunta.
- 158: qué métodos de pago sin tarjeta quiere anunciar en cada tienda.
- 233: la lista de curls hay que rehacerla sobre c51 antes de enseñársela.

## Qué se puede aplicar ya al registro

1. **238:** texto de Dot, tal cual.
2. **221, 252 y 304:** los textos corregidos de arriba (no los de Dot).
3. **255:** «53 de 58 con botón; 52 reproducciones concluyentes; Plancha no concluyente; 5 con fotos por diseño, a la espera de Marcos».
4. **110:** «Apertura ≤ 1 s medida en QA85 (c46). El toque tras desplazar sigue sin probar: encargo 87, punto 2». Sin parche.
5. **246:** los bloqueos de las filas 9, 13, 17, 27, 28, 29 y 45 (qué necesita cada una). Los criterios PASA no: la fila 13 dice «+28 días» y hay que contrastarla antes con `src/lib/planRenewal.ts:14-16` (ventana de 7 días antes a 30 después).
6. **138:** «0 de 40 fichas con `checkedAt` (0 de 512 en el catálogo); 14 discrepancias con acción descrita; falta revisor profesional».
7. **100 y 258:** «Listo en la candidata 47; solo falta desplegar; única migración pendiente: 0025».
8. **42:** «Cambiado en código (`837fc050`, c51), sin probar; falta la prueba en teléfono y la maqueta».
9. **A (214, 232, 234, 236, 241, 136, 157, 177, 179, 198, 203):** «Sin prueba específica en c51»; los protocolos de Dot sirven de base para el encargo a la PC, quitando la parte de «Muy grande» y cambiando «día 21» por «día 28» en el 157.

**No aplicar:** el 195 (54 ids), el 233 (lista de curls), la nota 21/28 del 139 ni la columna «código en c07» de la sección C.

## Criterios de aceptación de la segunda vuelta

Con `c532683c` accesible en un remoto, Dot debe rehacer solo esto:

1. **195:** lista de ids sin foto en c51, coherente con `exerciseThumb.test.ts:45` (deben ser solo los que esperan par de Dot). Acepto si cada id se justifica con el mapa del que carece.
2. **233:** todos los curls de bíceps de c51 con su `-thumb.webp`; estado de patada de glúteo y sentadilla en Smith con id.
3. **Sección C:** una ficha por punto con pasos numerados y archivo y línea de c51. En 117, incluir el sábado de 9 a 12 (`planDelivery.ts:19`).
4. **42:** maqueta o fecha, y diagnóstico sobre `supplement.tsx:421` de c51.
5. **Texto fusionado** de 9/25/216/218/10 en un párrafo, con la cuenta de 17 o 18 aclarada desde el inventario.
6. **Lista de despliegue** con las siete faltas del punto 4.
7. Corregir el blob de QA65 a `fc7fb8fb`.
