# Informe: configuración de tienda en web (corte 2026-11-29)

Solo informe: no se cambió nada en `src/`. Verificado en navegador de escritorio (Playwright, Chromium, viewport 390x844, deviceScaleFactor 2, ES). **No es prueba en teléfono.**

## Origen
- Rama `origin/claude/expo-calorie-counter-app-8ltevm`, worktree `/home/user/wt/tienda` (rama local `wt4/tienda`).
- SHA auditado: `b1adf24afc86ca1d7ba8523b45f610c6498d765d` («cola: tarea 11 hecha»).
- Build: `NODE_ENV=production npx expo export --platform web --clear`, sin `EXPO_PUBLIC_PLANS_PREVIEW`. Con esto `isStoreBuild` es verdadero (los stubs de `metro.store-stubs.js` están activos: `exerciseImages`, `exerciseMediaBundled`, `exercises.json`, `libraryPosters`) y `FEATURES.plansPreview` queda activo (solo se apaga con `=0`).

## Tamaños
| Medida | Valor |
|---|---|
| JS total (`_expo/static/js/web`) | 6.773.853 B (6,5 MB): entry 6.595.914 B, index 45.266 B, worker 132.673 B |
| `dist/assets` (todo el resto) | 74.542.338 B (71,1 MB), 789 archivos |
| `dist` completo | 81.332.142 B (77,6 MB), 795 archivos |
| Tipos | 718 webp, 45 png, 23 ttf, 1 wasm, 1 db, 3 js, 2 html, 1 ico, 1 json. Cero mp4/webm/gif |

Mayores: `generic-foods.db` 11 MB, `atlas.html` 5,9 MB, fuente MaterialCommunityIcons 1,3 MB, SourceSerif4 1,2 MB, wa-sqlite.wasm 0,6 MB.
Por carpeta (webp): food-photos 171 + 171 thumbs, own-exercises/thumbs 131, supplements 81 + 81 thumbs + 18 category, ui/fotos 54, icons 27, zones 6, plans 4.

## Comprobación RepDB: no hay datos ni dibujos
Cómo se verificó (script `tienda-scripts/tienda-check.js`, fuera del repo):
1. Nombres de archivo: ningún archivo de `dist` se llama `*repdb*` ni `exercises*.json`. Las 1083 imágenes de `assets/exercises/` (dibujos RepDB) no aparecen: ninguno de los 609 ids de `src/data/exercises.json` coincide con un nombre de archivo de `dist`, salvo `superman-v2_1.webp`, que es una miniatura propia (`own-exercises/thumbs`), no RepDB.
2. Contenido del bundle contra los 609 ejercicios de RepDB: `about.en` primeros 50 caracteres, 0 coincidencias; primer paso en inglés, 0; ids concretos (`ab-wheel-rollout`, `downward-dog-pedal`, `zottman-curl`), ausentes. Coincidencias sueltas de nombres o ids (`squat`, `walking`, `running`, `Plank`, `Lunge`, `bird-dog`, `hip-thrust`, `jump-rope`) son palabras comunes que ya usa otro código de la app (actividades, ejercicios propios), no datos de RepDB.
3. `grep -i repdb` en todo `dist`: 7 coincidencias, todas en `entry-*.js`, y todas son **texto de atribución y enlace** (`REPDB_CREDIT` «Exercise data by RepDB (repdb.co)», `REPDB_URL`, la nota «Ejercicios, dibujos y textos de RepDB…» en ES y EN, y el enlace de fuente en Ajustes). Ningún dato. `atlas.html`: 0 coincidencias.
4. El stub `src/data/store-stubs/exercises.json` es `{ "exercises": [] }`, y la propia Biblioteca lo confirma con «0 ejercicios».

Resultado: **sin contenido RepDB en la salida** (solo la atribución, ver problema 1).

## Medios propios incluidos
- Miniaturas de inicio/final de ejercicio propio: `assets/own-exercises/thumbs`, 131 archivos (73 nombres base, 60 de ellos con «inicio»), 815.100 B. No va ninguno de los 120 webp grandes de `own-exercises/webp`.
- Fotos de zona/espalda: `assets/ui/fotos` 54 (por ejemplo `dorsales-espalda-1024`, `dorsales-tarjeta-512`, `dorsales-anatomia-512`), `assets/zones` 6 (`back`, `arms`, `legs`, `chest`... a 384).
- Pósters de Biblioteca: **ninguno** (`libraryPosters` está stubbeado, vacío).
- Videos de ejercicio: ninguno.

## Rutas (todas sin errores de consola, sin respuestas >= 400, sin imágenes rotas)
| Ruta | Qué muestra |
|---|---|
| `/workout` (Entrenar) `01-entrenar.png` | 6 zonas con conteos (Piernas 22, Glúteos 15, Espalda 10, Pecho 8, Abdomen 13, Brazos 18), buscador, Ver por músculo, Mis récords, Mis rutinas. Correcto |
| Zonas `02` a `06` | Glúteos, Pecho y Abdomen abren la pantalla editorial «Explora los ejercicios de esta zona» con fotos y lista «VERIFICADOS». Piernas y Brazos abren la lista simple con filtro de equipo (sin pantalla editorial, es el diseño actual). Correcto |
| Espalda lista directa `07` | «Ejercicios de Espalda»: 10 filas con filtro de equipo, miniaturas propias. Correcto |
| Detalle propio `08` (`/workout-exercise?id=remo-con-barra`) | Dos imágenes propias (inicio y final), cómo se hace, errores comunes, más fácil y más difícil, registro de series. Correcto |
| Dorsales `09` | Pantalla de zona «Dorsales / Parte lateral de la espalda», 10 ejercicios, fotos propias. Correcto |
| `/exercises` (Biblioteca) `10` | **No es blanco ni falla.** Muestra título «Biblioteca de ejercicios», «0 ejercicios con dibujo, músculos y pasos», buscador, filtros Zona/Equipo, «0 ejercicios» y «No hay ejercicios con esa búsqueda.», más la atribución RepDB. Ver problema 1 |
| `/plans` `11` | Etiqueta «Vista previa · Compra no disponible» y aviso «Contenido de ejemplo… Todavía no se puede comprar nada». Reto de 21 días, Plan personalizado, Plan aumento de glúteos («No disponible»). Sin imágenes, nada se ve roto. Al final, «Recursos > Biblioteca de ejercicios» (ver problema 1) |
| Producto plan `12` (`/plan-product?kind=plan&weeks=8`) y guía `13` | Duración o objetivo, qué incluye/no incluye, requisitos, devoluciones, «Precio previsto 285 USD» (guía 30 USD) y «Verás el precio en la tienda antes de pagar». Pie: «Vista previa con contenido de ejemplo… Todavía no se puede comprar». No hay botón de pago ni compra; solo «Comprobar los requisitos». Sin medios, nada roto |
| `/coach` `14` | Tarjeta de Marcos, Planes, Retos, Mensajes (Pronto), banner «VISTA PREVIA · CONTENIDO DE EJEMPLO» a Retos y planes. Correcto |

Capturas: ver los 14 `.png` de esta carpeta (780x1688, todas menores de 400 KB; las de fotos se cuantizaron a 128 colores para bajar de 400 KB, por lo que los degradados pueden tener bandas leves). Son la pantalla visible, no la página completa.

## Problemas encontrados
1. **Biblioteca (`/exercises`) está accesible y vacía en la build de tienda** (media). Como `plansPreview` está activo por defecto, hay tres puntos de entrada: «Recursos > Biblioteca de ejercicios» en `/plans` (con el subtítulo «0 ejercicios con dibujo, músculos y pasos»), el botón «library» al final de `guide.tsx` y la URL directa. El estado vacío no es honesto: dice «No hay ejercicios con esa búsqueda» aunque nadie buscó, y la nota «Ejercicios, dibujos y textos de RepDB (versión gratuita)» más el enlace a repdb.co aparecen en una pantalla que no contiene nada de RepDB. Recomendación: ocultar la entrada y la ruta cuando `isStoreBuild`, o mostrar un vacío propio («Próximamente») sin la atribución.
2. Atribución a RepDB también en Ajustes (`settings.exerciseSource`), con enlace, aunque la tienda no incluye datos de RepDB. No rompe nada; decidir si se mantiene.
3. Menor: `/plan-eligibility` se titula «Antes de comprar», mientras el resto de la vista previa insiste en que no se puede comprar. Sin pago real, pero el texto sugiere lo contrario.
4. Menor (datos, no de tienda): «Patada de glúteo en cuatro apoyos» aparece también en Abdomen.
5. Aviso de peso: el paquete web de tienda pesa 77,6 MB, dominado por `generic-foods.db` (11 MB) y `atlas.html` (5,9 MB). No es un fallo, pero conviene saberlo.

## Limitaciones
- Solo web de escritorio en Chromium; no se probó en teléfono ni en el binario nativo de tienda.
- Un solo idioma (ES), un ancho (390), claro; no se recorrió EN ni oscuro.
- El build se sirvió con un servidor estático local con fallback a `index.html`; la ruta `/exercises` y las demás se cargaron por URL directa tras completar el onboarding (opción «nutrición»).
