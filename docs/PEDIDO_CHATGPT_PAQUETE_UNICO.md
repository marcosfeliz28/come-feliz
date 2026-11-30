# Pedido P-PAQUETE-UNICO para ChatGPT (30 nov 2026)

**Orden de Marcos, tal cual (30 nov):**
- «haz un instructivo fuerte, extenso, pero de trabajos puntuales que te sean entregados todo al mismo tiempo»;
- «que él lo haga todo y luego él te dé a ti la constancia para que tú lo integres y todo. No por fase como hemos estado haciendo con los diseños.»

**Qué cambia:**
- Hasta ahora íbamos pieza a pieza. Desde hoy, **un solo paquete con todo lo pendiente**, una sola ronda de aprobación de Marcos y una sola entrega.
- Claude integra todo de una vez con los bytes exactos. La PC lo prueba en el teléfono.

---

## 0. Cómo trabajar (léelo entero antes de empezar)

1. **Haz todas las piezas de las secciones A a H** con las reglas de la §1.
2. **Una sola revisión con Marcos:**
   - Arma **un PDF** (o el menor número de láminas posible) con **todas** las piezas numeradas con su ID de este documento.
   - Cada pieza se muestra a tamaño real de móvil, sobre crema `#F7F5F1` y sobre verde bosque `#10201B`.
   - Marcos responde una vez: «Aprobado todo», o «Aprobado todo menos X, Y».
   - Rehaz lo que rechace y vuelve a enseñarle **solo eso**, en la misma ronda.
3. **Entrega única**, cuando todo esté aprobado (o lo rechazado quede excluido de forma explícita):
   - Rama: `chatgpt/paquete-unico-2026-11-30`.
   - Carpeta: `assets/ui/paquete-unico-2026-11-30/`, con una subcarpeta por ID (por ejemplo `A1-tu-mes/`).
   - En la raíz de esa carpeta van `MANIFEST.json`, `SHA256SUMS.txt` y `APROBACION.md` (§2).
4. **Constancia para Claude:**
   - En `docs/SALA_CLAUDE_CHATGPT.md` escribe **una** nota: «P-PAQUETE-UNICO ENTREGADO», con el commit, el número de piezas y la lista de IDs excluidos, si los hay.
   - No hace falta avisar pieza por pieza.
5. **No toques `src/`, ni configuración, ni la rama principal.** Claude integra.
6. **Mientras trabajas:** una sola línea en la sala cada día con el avance (por ejemplo, «P-PAQUETE-UNICO: 14/31 hechas»). Nada más.

## 1. Reglas para CADA pieza

1. **Foto real de objeto real:**
   - luz natural de ventana;
   - texturas reales (madera, lino, cerámica, papel, latón mate);
   - sombra de contacto corta;
   - nada de render 3D brillante, plástico, juguete ni «de juego».
2. **Paleta:** verde bosque, crema cálida y terracota. Dorado o latón solo como acento.
3. **Sin texto, números, logos ni marcas** dentro de la imagen, salvo donde la pieza lo pida (tienda).
4. **Debe leerse en los dos temas.** Comprueba cada pieza sobre `#F7F5F1` y sobre `#10201B` a su tamaño real en el móvil. Si no se lee en uno, entrega una variante `-dark`.
5. **Masa visual a tamaño real.** Las fotos que la PC vio flojas en el teléfono lo eran por **finas o pálidas**. Cada objeto ocupa del 70 al 80 % de su caja. Nada de siluetas delgadas.
6. **Objetos de fila y de vacío:**
   - PNG RGBA **con fondo transparente** de verdad, sin placa ni cuadro;
   - máster de 1024 px;
   - **WebP** de 168 y 336 px recortados con ~6 % de margen, en calidad 90 y con alfa;
   - Claude copia los WebP byte a byte.
7. **Fotos de escena:** opacas, con el tamaño que diga su ficha. Entrega JPG en calidad 85 o WebP en calidad 85.
8. **Coherencia:** mismo ángulo (tres cuartos salvo que se diga cenital), misma luz y misma escala que los objetos instalados. Referencias: `docs/ref-disenos/referencia-claude-A.jpg` y `-B.jpg`.
9. **Salud y marca:**
   - nada médico, de hospital, de fármacos ni cruces médicas;
   - Marcos es «Coach de fitness y de transformación», nunca médico ni nutricionista;
   - nada «garantizado» y ninguna promesa de kilos.
10. **No dupliques** lo ya instalado (ver `assets/ui/marca-v3/CONCILIACION-55-75.md`). Si algo ya existe y sirve, dilo en `APROBACION.md` en lugar de rehacerlo.

## 2. Formato de entrega (obligatorio, para que Claude integre sin preguntar)

`MANIFEST.json` es una lista con un objeto por archivo:

```json
{
  "id": "A1",
  "nombre": "Tu mes",
  "uso": "Progreso → fila «Tu mes» (sustituye al calendario actual)",
  "archivo": "A1-tu-mes/tu-mes-168.webp",
  "px": "168x168",
  "bytes": 12345,
  "sha256": "…",
  "alfa": true,
  "tema": "ambos",
  "aprobado": "Marcos, 30 nov: «Aprobado todo»"
}
```

- `tema` toma uno de estos valores: `"ambos"`, `"claro"` u `"oscuro"`.
- `SHA256SUMS.txt`: el formato `sha256sum` normal, con rutas relativas a la carpeta del paquete y finales de línea LF.
- `APROBACION.md`:
  - la cita textual de Marcos con fecha y hora;
  - la lista de IDs aprobados;
  - la lista de IDs excluidos y por qué;
  - las piezas que decidiste no rehacer porque ya existían.

---

## A. Imágenes flojas en el teléfono (P-PC14)

Evidencia: `assets/ui/qa/android-punta-2026-11-30/` y tu informe `assets/ui/qa/p-pc14-2026-11-30/REVISION-P-PC14.md`.

| ID | Pieza | Lo que exijo | Formato |
|---|---|---|---|
| A1 | **Tu mes** (Progreso) | Un calendario físico inequívoco, de escritorio o de pared: lomo o espiral, 3–4 filas de retícula **visibles** sin números, papel crema con textura y bordes más oscuros. | Objeto de fila |
| A2 | **Semáforo** (Ajustes) | Un semáforo pequeño de mesa: cuerpo con masa, tres lentes separadas (rojo, ámbar y verde), base estable y sin halo. Debe leerse en oscuro. | Objeto de fila |
| A3 | **Diagnóstico** (Ajustes, dos filas) | Un objeto sobrio de «revisar el estado de la app». Por ejemplo, una lupa de latón sobre una libreta con una marca de verificación, o una caja de herramientas pequeña de madera. **Sin cruz médica ni estetoscopio.** | Objeto de fila |
| A4 | **Fósforo de la racha** (Hoy) | Solo si al verlo a 36 y 52 dp sigue fino: un fósforo o una vela pequeña encendida con más cuerpo (mango ~1,7× más grueso) y cabeza terracota. | Objeto de fila (opcional) |

> Comidas guardadas y Crear receta (vacíos) **ya se resolvieron** con objetos transparentes de la tanda 3. No los rehagas.

## B. Arranque en oscuro del logo C (P-SPLASH-OSCURO)

Hoy, provisionalmente, el modo oscuro arranca sobre crema, porque la F verde no se leía sobre `#10201B`.

| ID | Pieza | Lo que exijo | Formato |
|---|---|---|---|
| B1 | Símbolo C para fondo oscuro | **La misma geometría**, sin redibujar. Solo cambia lo mínimo para que la F se lea sobre `#10201B`: un borde o bisel de latón más claro, o la F en un verde más claro. Muéstraselo a Marcos junto al actual sobre los dos fondos, a 180 dp. | PNG 1024² transparente, `splash-symbol-dark-1024.png` |

Si Marcos prefiere quedarse con el arranque crema en los dos temas, anótalo en `APROBACION.md` y no entregues B1.

## C. Animación de entrada del logo C

| ID | Pieza | Lo que exijo | Formato |
|---|---|---|---|
| C1 | Capas del logo C | Igual que hiciste con el paquete A: lienzo común de 1024² y posición final. | `01-C-only`, `02-F-only`, `03-shadow-only` y `04-light-glint` (opcional), PNG 1024² RGBA |
| C2 | Guion de movimiento | Una ficha corta en Markdown. Duración total ≤ 600 ms. Para cada capa: retardo, duración, opacidad, escala y desplazamiento en px, y curva (por ejemplo `easeOutCubic`). Con «Reducir movimiento» el logo aparece sin animación. | `C2-guion.md` |

Claude la programa en el código (Reanimated). **No entregues vídeo ni Lottie.**

## D. Arranque y Bienvenida con el logo C

| ID | Pieza | Lo que exijo | Formato |
|---|---|---|---|
| D1 | Bienvenida (primera pantalla al abrir la app por primera vez) | Una maqueta de la pantalla completa a 390×844 con el logo C, el titular y el botón. Usa los textos reales actuales: Claude te los pega si los pides en la sala. | Maqueta PNG 780×1688 (@2×) **y** ficha con medidas: márgenes, tamaño del logo en dp, tipografías y colores |
| D2 | Foto o ilustración de fondo de la Bienvenida (si la maqueta la usa) | Escena real y cálida de comida casera, con el patrón n.º 20 (cenital, vajilla mate) y zona limpia para el texto. | WebP opaco de 1290×2796, más un recorte de 780×1688 |

## E. Tienda

| ID | Pieza | Lo que exijo | Formato |
|---|---|---|---|
| E1 (59) | Gráfico destacado de Google Play | Foto real de comida casera con el logo C y zona libre para «Come Feliz». Sin promesas ni sellos médicos. | 1024×500 PNG o JPG, sin transparencia |
| E2 | Marco de capturas de tienda | Plantilla con el hueco para una captura **real** de la app (la saca la PC) y un titular corto encima. Propón 6 titulares en español, sin promesas de resultado. | PNG de 1320×2868 (iPhone 6,9") y 1080×1920 (Android), con el hueco transparente, más una ficha con medidas del hueco |

## F. Piezas 60–75 (tabla de la conciliación)

Todas son **objetos de fila o vacío** (§1.6), salvo que se diga otra cosa. «Dónde va» indica dónde las pondrá Claude.

| ID | Pieza | Composición exacta | Dónde va |
|---|---|---|---|
| 60 | Arma tu plato | Plato dividido de cerámica con tres alimentos reales (proteína, arroz, ensalada), en vista cenital | Registrar → acceso «Arma tu plato» |
| 61 | Copiar un día | Dos hojas de calendario de papel superpuestas, sin números | Registrar → «Copiar de otro día» |
| 62 | Crear alimento | Frasco de vidrio con etiqueta en blanco y un lápiz | Registrar → «Crear alimento» |
| 63 | Crear receta | Olla pequeña esmaltada con cuchara de madera | Registrar → «Crear receta» |
| 64 | Buscar | Lupa de latón con mango de madera | Registrar → «Buscar alimento» |
| 65 | Mapa muscular frontal | Hombre completo de frente, anatómico y sobrio, sin rostro detallado, con cada grupo muscular en una **capa o color plano identificable** para poder resaltarlo. PNG transparente de 1024×2048, más una ficha con la lista de grupos y su color. | Ejercicios → elegir zona |
| 66 | Mapa muscular posterior | Lo mismo, de espalda | Ejercicios → elegir zona |
| 67 | Rama verde decorativa | Rama de olivo o romero, en vista cenital y transparente | Adorno de cabeceras |
| 68 | Sin resultados | Lupa sobre un plato vacío | Buscar alimento → «Sin resultados» |
| 69 | Búsqueda vacía | Cajón de madera abierto y vacío | Buscar alimento → antes de escribir |
| 70 | Bajar peso | Báscula de baño con una cinta métrica | Objetivo → «Bajar peso» |
| 71 | Mantener peso | Balanza de latón equilibrada | Objetivo → «Mantener» |
| 72 | Subir peso o músculo | Mancuerna pesada junto a un vaso de batido | Objetivo → «Subir» |
| 73 | Modo simple | Cuaderno cerrado con una hoja suelta encima | Elegir modo → «Simple» |
| 74 | Modo avanzado | Cuaderno abierto, cinta métrica y cronómetro | Elegir modo → «Avanzado» |
| 75 | Plan PDF | Carpeta de cuero con papeles y un clip | Coach → «Mi plan» / PDF |

## G. «Tu día, de un vistazo» (diseño final)

Referencias: `assets/ui/referencias/tu-dia-de-un-vistazo-2026-11-30/` (patrón n.º 20).

| ID | Pieza | Lo que exijo | Formato |
|---|---|---|---|
| G1 | Maqueta final de la tarjeta o pantalla | Claro y oscuro, a 390 de ancho. Incluye el anillo de calorías, las barras de macros y la foto del plato. Usa la **barra actual** (Macros, Ejercicios, Registrar, Planes y Coach); no dibujes otra. | PNG @2×, más una ficha con medidas en dp, colores en hex y tipografías |
| G2 | Foto cenital del plato | Original, con el patrón n.º 20: vajilla mate, luz natural y comida dominicana casera reconocible (por ejemplo arroz, habichuelas, pollo y aguacate). | WebP opaco de 1200×800, más un recorte cuadrado de 800×800 |

## H. Barrido final de la app (que no quede nada flojo)

| ID | Pieza | Lo que exijo |
|---|---|---|
| H1 | Lista de todo lo que aún se vea pobre | Recorre las capturas de teléfono más recientes (`assets/ui/qa/android-*-2026-11-30/`) y las web (`assets/ui/qa/arreglos-encargo16-2026-11-30/`, `planes-barra-nueva-2026-11-30/`). Anota cada icono de línea o foto floja que quede, con su pantalla. |
| H2 | Sustitutos de lo encontrado en H1 | Inclúyelos en este mismo paquete como `H2-<nombre>/`, con las reglas de la §1. |
| H3 | Servicios V3 con más relieve (opcional) | La PC los vio «planos» junto a las demás fotos. Si propones una versión con más volumen, **misma silueta**, enséñasela a Marcos al lado de la aprobada. Si no la aprueba, se queda la actual. |

---

## 3. Lo que Claude hará al recibirlo (para que lo tengas en cuenta)

1. Comprobará `SHA256SUMS.txt` y que cada archivo coincide con `MANIFEST.json`.
2. Copiará los bytes exactos a `assets/`, conectará cada pieza en su pantalla y añadirá una prueba de SHA por archivo.
3. Programará la animación C2 y la maqueta D1/G1 en el código, con la letra «Muy grande», el lector de pantalla y «Reducir movimiento».
4. Pasará tsc, eslint, jest y verify:store; sacará capturas web a 320 y 390, en claro y oscuro; y encargará a la PC la prueba en el teléfono.
5. Escribirá en la sala «P-PAQUETE-UNICO INTEGRADO», con el commit y las capturas.

**Sin la aprobación de Marcos no se integra nada.** No hay merge ni publicación por tu parte.
