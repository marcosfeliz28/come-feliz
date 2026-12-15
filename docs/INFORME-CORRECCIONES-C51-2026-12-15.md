# Informe de correcciones sobre la candidata 51 · 15-dic-2026

Origen: informe de Dot `docs/revisiones-dot/2026-12-15-COTEJO-Y-RESUELTO.md` (rama `chatgpt/visual`, commit `b0f6dcde`), con sus adendas de pruebas en C51.
Rama de trabajo: `claude/correcciones-c51`, cabeza `fdc2fd34`, base `c532683c` (C51). Subida a GitHub como rama aparte; no se publicó, no se desplegó, no se gastaron créditos, no se usó Fable.
Revisión: hecha por Claude con subagentes en paralelo (un worktree por frente). Sin Fable, por orden de Marcos.

## Verificación de la rama integrada (fdc2fd34)
| Comprobación | Resultado |
|---|---|
| `npx tsc --noEmit` (app) | limpio |
| `CI=true npx jest` (app completa) | 442 suites, 4793 OK, 2 omitidas (antes: 440 suites, 4722 OK) |
| `npm run verify:store` | OK, sin marcadores de RepDB ni QA en 1725 archivos |
| `npm run verify:qa-config` | OK |
| `coach-app`: `tsc --noEmit` | limpio |
| Servidor: `vitest run` | 75 archivos, 1160 pruebas OK |
Todo esto son pruebas automáticas. **Nada se verificó en teléfono ni en la Central real.**

## Fallos reproducidos en los celulares
| # | Fallo (dónde se vio) | Corrección | Commit | Probado automáticamente | NO PROBADO (lo debe repetir Claude PC) |
|---|---|---|---|---|---|
| 1 | Navegación de Suplementos: «Explorar suplementos» crea una segunda lista; hacen falta 3 «Atrás» para llegar a Coach (OUKITEL, C51) | `src/lib/supplementNav.ts` nuevo. Con la lista en la pila: `dismissTo('/supplements')`. Sin lista (enlace profundo): `replace('/supplements')`. `src/app/supplement.tsx` lo usa | `c22d4b47` | `supplementExplore.test.tsx` (ambos casos con router simulado); 64 pruebas de suplementos | Recorrido A (Coach→Suplementos→ficha→Explorar→Atrás→Atrás), A2 (vía «Relacionados») y B (enlace directo en frío y con la app abierta). 3 corridas en ZTE y OUKITEL |
| 2 | Mapa corporal, Espalda: marcador de Deltoide lateral selecciona Deltoide posterior (ZTE) | Ancla (308,230)→(300,245) en `src/lib/bodyMap21.ts` | `f33a6ca5` | `bodyMapAnchors.test.ts`, 63 casos; falla con los datos anteriores en 6 casos | Las 21 zonas por etiqueta y por marcador, desde una selección distinta, claro y oscuro, 21/21 |
| 3 | Mapa corporal, Espalda: marcador de Abductores no selecciona nada nuevo (ZTE) | Ancla (642,579)→(606,424); recorte de 2 vértices del trazo de Glúteos para que no lo tape; además Deltoide posterior (626,238)→(638,214), que no caía en ninguna región | `f33a6ca5` | igual que el 2 | igual que el 2; comprobar que Glúteos sigue respondiendo en su zona baja |

Quedan abiertos del mapa: correspondencia anatómica (en la imagen de verificación Abductores es una tira lateral del muslo; el trazo aprobado lo pone en la cadera), el solape Deltoide lateral/posterior (46 % del lateral), lista de ejercicios por zona y lector de pantalla.

## Otros fallos reproducidos por la PC
| Fallo | Corrección | Commit | Probado automáticamente | NO PROBADO |
|---|---|---|---|---|
| Central: 401 «Esta petición ya se usó» (coach_replay) al publicar con la lista abierta (QA86b) | `coach-app/src/core.ts`: cola serial de peticiones firmadas, marca monótona por clave compartida, un único reintento ante coach_replay | `f3d1c18c` | `server/test/coach-client-queue.test.ts`: 10 y 50 peticiones en paralelo con 0 errores 401; reintento una sola vez; otros errores sin reintento (36/36 en pruebas afines). No se comprobó que las pruebas nuevas fallen sin el arreglo | En la Central real: 10 avisos seguidos con la lista abierta, 0 respuestas 401; mensaje individual y de difusión sin duplicados |
| «Diferencia» no crece con la letra (OUKITEL, Vista completa) | `CompareCard.tsx`: con escala de letra ≥ 1,15 la etiqueta va arriba y los tres valores comparten el ancho. Sin cambio con letra normal | `8fd7a2c5` | `compareHeaderWordFit.test.tsx` | Cuatro ajustes de letra (1,0 Normal; 1,3; 2,0; 1,0 + «Muy grande»), medir la fila |

## Observaciones revisadas sin cambiar la app
| Observación de Dot | Resultado |
|---|---|
| Repeticiones 99999→999999 en SetLog | No hay código que añada un dígito al tocar; 99999 y 999999 ya se rechazaban al «Anotar serie». Lo más probable es el toque del arnés de QA (no reproducible leyendo el código). Cambio hecho: el aviso ahora dice el límite (hasta 1000 repeticiones; 1000 kg o 2204 lb) y no borra lo escrito (`7e347885`; pruebas en `workoutLog.test.ts`). El borrador que no reaparece al reabrir es a propósito (privacidad) |
| «Ver progreso» ausente en Herramientas de entrenamiento | Por diseño: se retiró en el encargo 51 (abría el progreso de peso). Una prueba exige que no aparezca |
| `/exercises` «biblioteca no disponible» | Intencional en builds de tienda y QA; comportamiento de tienda intacto |
| Visor de fotos, botones de zona del mapa, «Borrar búsqueda» | Ya correctos en el código (rol, nombre, 48 dp); TalkBack sin probar |
| Parche de Dot para el 110 | No se aplica: C51 ya trae `compareKeys` (`src/lib/supplements.ts` 765–803) |
| Parche de Dot para el 42 | Se aplicó en su versión de dos casos (ver fallo 1), no el `dismissTo` solo |

## Pendientes que no se pueden resolver desde Cloud
- Prueba en teléfono de todo lo marcado «NO PROBADO».
- TalkBack con voz y gestos, escalas de letra cruzadas, claro/oscuro, galería restante (18 destinos de las 71 rutas).
- Servidor, chat, compras con cuentas de tienda, avisos, cambio de llave real y despliegue (con orden de Marcos; solo falta la migración 0025).
- Decisiones de Marcos: curl cuestionado, 5 vídeos provisionales, WhatsApp/foto/Génesis de la web.
- Persona: `checkedAt` de las 40 fuentes (0 puestas) y 14 discrepancias.

## Conservado
Las pruebas físicas que Dot y Claude PC ya hicieron (110 4/4 en OUKITEL, 42 reproducido, mapa 19/21 por marcador, 53+18 destinos de galería, reproducción de 4 clips en rutina, conteos 1·1) quedan tal cual en su informe; este informe no las repite ni las extiende. Distinción: **probado = pruebas automáticas de esta rama**; **pendiente = teléfono o servidor real**.

## Actualización 2 (tras las pruebas de Dot en C52, 15-dic)
Rama `claude/correcciones-c51`, cabeza `0008ee89ca0ae952dabafb8a7dd50378a455bbdb`. Verificación: tsc limpio, jest 442 suites / 4795 OK (7 omitidas: las 5 de navegación real, que corren solo con `@testing-library/react-native` instalada aparte), verify:store OK.
Pruebas de Dot en ZTE y OUKITEL sobre fdc2fd34: mapa PASA 504/504; Central PASA 3×10 con 0 errores 401; repeticiones y pesos PASA; Suplementos B PASA; **A2 FALLA** y **Diferencia con «Muy grande» FALLA**.
- A2 (causa demostrada con navegación real de expo-router): `useRootNavigationState` devuelve una sola ruta `__root`, la detección de la lista nunca acertaba y siempre se reemplazaba la ficha por una segunda lista. Corregido en `ee5f6ea5`/`ee9d524e`/`ca26da05`: se lee la pila de la propia pantalla (`useNavigation().getState()`) y se retiran las entradas sobre la última lista. 5 pruebas con pila real (A, A2, B, B2, enlace directo→Relacionados→Explorar).
- Diferencia con «Muy grande»: solo se miraba la escala del sistema; ahora también la de la app (`TEXT_SCALES`). Corregido en `0008ee89`, con prueba que falla sin el cambio.
- 110: con toque inmediato tras desplazar falla 0/10 y con pausa de 950 ms pasa 3/3. Es el comportamiento de Android (el toque frena la inercia); no se cambió nada. Decisión pendiente: probar `decelerationRate="fast"`.
- Pendiente de prueba en teléfono con una versión nueva de esta rama: Suplementos A, A2 y B; Diferencia con «Muy grande»; rotación de llave en D1 limpia; conteos C46→C51.
