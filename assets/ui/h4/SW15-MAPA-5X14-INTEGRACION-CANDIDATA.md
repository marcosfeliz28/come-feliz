# SW-15 · Candidata de integración del mapa 14 zonas

**Estado:** candidata aislada; no fusionada ni publicada.  
**Rama:** `chatgpt/sw15-map-ui-5x14`  
**Base exacta:** `f0a23a6522370f687e7657c37e965c15e76e2be9`

## Qué implementa

- Conserva el atlas aprobado y añade un adaptador de selección para 14 zonas visibles: 6 frontales y 8 posteriores.
- Mantiene la lista accesible equivalente bajo el atlas.
- Cada fila activa resuelve exclusivamente contra `ownExercises()` y abre `/workout-exercise?id=<id>`.
- No depende de RepDB ni de `/exercise`; por tanto, la ruta no desaparece en el paquete comercial.
- Conserva búsqueda, filtro de equipo, geometría del atlas, navegación existente, Registrar y la barra `5 + Más`.
- Mantiene ES/EN en nombres, pasos, errores, músculos y textos del selector.
- No incorpora imágenes ni videos nuevos; las fichas sin medio exacto usan el respaldo ya existente de la app.

## Resultado honesto

| Métrica | Resultado |
|---|---:|
| Zonas visibles | 14 (6 frente / 8 espalda) |
| Zonas con cinco ejercicios directos y ficha propia | 14 |
| Zona pendiente | ninguna |
| Rutas propias activas | 70 |
| IDs sin resolver | 0 |
| Duplicados dentro de zona | 0 |
| Entradas nuevas originales ES/EN | 33 |
| RepDB activado o copiado | 0 |
| Atlas modificado | no |

Pantorrillas muestra cinco ejercicios de fuerza. El estiramiento de pared sigue disponible en la biblioteca como movilidad, pero no se usa para maquillar el conteo de fuerza.

## Fuentes de los borradores originales

- `front.json`: SHA-256 `d21e44de44b97c3e312ab8c3676e6f3dc4c716c474a1d617ac939d68d08be35c`
- `front-alternative.json`: SHA-256 `d0e5ff03db9e9f42e45a70a7f98c22bd1d12c489eb6328c21f94112aae75d465`
- `shoulders-triceps.json`: SHA-256 `b1d139ae8a1720400288b68f7b7b3d54de191c41d887755994e67f9846793a15`
- `posterior.json`: SHA-256 `598723d2d559d2105ab668aada3579b5ea16727d8039c21b30d3ebb7126a777d`
- `posterior-alternativas.json`: SHA-256 `c46bc7dea4c4efc6b809e81d9fa217b78cceeecc718c53e0eb34c50433864532`
- `abductores-final.json`: SHA-256 `e071e731e666ede939acfd0bda9847b1ec5032cabe2eb962903514392b978c0b`; evidencia de revisión PMID 19574661 y 22488226

## Retenciones deliberadas

No se activaron cinco candidatos originales porque la ficha o el equipo no pasaban la ruta segura:

- `hanging-leg-raise`: se sustituyó por `cf-sw15-reverse-crunches`; no se equiparó barra fija con barra de pesas.
- `chin-ups`: se sustituyó por `cf-sw15-chest-supported-db-row`.
- `ball-leg-curl`: se sustituyó por `cf-sw15-leg-curl`.
- `nordic-hamstring-curl`: se sustituyó por `cf-sw15-banded-standing-curl`.
- `banded-clamshell`: sustituido por la ficha original `cf-sw15-side-lying-hip-abduction`; no se activó clamshell.

## Pruebas ejecutadas

Validación estática contra los bytes de la rama:

- JSON propio: 93 entradas, 0 IDs duplicados y 0 rechazos de esquema detectados.
- Equipos, zonas, niveles y paridad de arreglos ES/EN: PASS.
- Selector: 14 zonas; conteos `[5,5,5,5,5,5,5,5,5,5,5,5,5,5]`; total 70.
- Todos los IDs del selector resuelven en el catálogo propio o en los cuatro IDs de reto absorbidos: PASS.
- Conteo visible usa el mismo filtro de filas. Pectorales: Todas = 5/5, Sin equipo = 1/5, búsqueda sin coincidencias = 0/5; ES/EN cotejados.
- La pantalla importa el adaptador y conserva la ruta `/workout-exercise`: PASS.
- Diff contra la base: solo `src/app/workout.tsx`, `src/data/own-exercises.json`, `src/lib/directMuscleMap.ts` y su prueba.

## Correcciones de interacción del revisor

- El mapa no afirma 14 blancos independientes sobre el cuerpo: implementa «selección de área → selector exacto».
- Un toque 2D funciona también cuando la preferencia visible es «Zonas» y no modifica esa preferencia guardada.
- Las áreas inequívocas se seleccionan directamente. Las áreas amplias ambiguas enfocan únicamente: Abdomen + Oblicuos; Glúteos + Abductores; Deltoide lateral + Deltoide posterior.
- El atlas 3D conserva su geometría. No inventa submallas para Glúteos/Abductores ni para las dos porciones del deltoides; muestra el mismo selector exacto.
- Un área 2D/3D sin destino directo borra la selección anterior, evitando filas obsoletas.
- «Explorar catálogo general» usa estado de navegación independiente: muestra la biblioteca completa aunque la preferencia guardada sea «Músculos».
- Los detalles editoriales aprobados continúan accesibles desde las tarjetas y desde un botón explícito al seleccionar una zona compatible.
- Antebrazos y Lumbares están fuera de las 14 áreas directas: tocarlos en el atlas limpia zona, músculo y selector; no abre un detalle legado no aprobado.

## Pruebas pendientes

El revisor ejecutó el parser/módulo aislado: 93/93 fichas aceptadas y 70/70 IDs resueltos. Una ejecución aislada adicional del filtro de Pectorales confirmó 5, 1 y 0 filas para Todas, Sin equipo y búsqueda sin coincidencias. La regresión usa matchers nativos del Jest del proyecto; no depende de `jest-extended`. Incluye Forearms y Lower back como geometrías sin ruta directa ni detalle heredado. No se ejecutaron TypeScript completo, Jest completo, APK, teléfono ni TalkBack en este entorno. Claude debe ejecutar `tsc`, lint, Jest y la ruta real en ambos idiomas antes de integrar. Debe comprobar selección desde atlas/lista, conteo, filtro de equipo, apertura y regreso desde cada ficha. Esta candidata no acredita compatibilidad con una implementación distinta de la base exacta indicada.
