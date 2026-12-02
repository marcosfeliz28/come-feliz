# SW-16 · comparación previa de navegación

Estado: **maquetas candidatas para decisión de Marcos**. No se cambió `src/`, no se integró en la app y no se probó en un teléfono.

## Propuestas vigentes

- **A — dos niveles abajo (recomendada por el encargo):** mantiene cinco destinos globales y agrega una fila contextual, excepto en Registrar. Macros: Resumen · Comidas · Agua y hábitos · Progreso. Ejercicios: Inicio · Rutinas · Mapa · Historial. Planes: Retos · A medida · Mis planes. Coach: Coach · Servicios · Mi resumen. Estos últimos tres grupos se muestran debajo de la comparación al mismo ancho del teléfono.
- **B7 — siete destinos en una fila (solicitud posterior de Marcos):** Macros · Progreso · Entrenar · Añadir · Planes · Coach · Ajustes. El engranaje de Ajustes permanece solo en A para no duplicar el destino en B7. Las etiquetas visuales compactas usan nombres completos como `aria-label` en el prototipo HTML.
- **Límite B7:** a 360 dp quedan ≈49 dp útiles por celda (≈54 dp a 394), con altura táctil 72 dp; supera la recomendación habitual de 3–5 destinos. Las etiquetas a 12–13 px incumplen el mínimo de 16 px. Se muestra como comparación del costo de espacio, no como opción lista para integrar.
- La opción B6 (seis destinos) fue una versión previa antes de la petición B7. Se conserva en el historial de Git, no en la comparación vigente.

El resumen de muestra está vacío y no incluye cifras nutricionales inventadas ni arco de progreso. Los iconos globales reutilizan las fotografías WebP aprobadas de `assets/icons/tabs/`. No se añadieron iconos fotográficos a la fila contextual.

## Exportaciones y SHA-256

Cada comparación contiene A y B7; las filas contextuales de Ejercicios, Planes y Coach se muestran al ancho real de 360/394 px.

| Archivo | Escenario | Dimensión | SHA-256 |
| --- | --- | ---: | --- |
| `renders/sw16-light-360-muy-grande.png` | Claro · 360 dp · Muy grande | 832×1172 | `e00a44a2000d869f71e9ff9e32241f690d1d2ae3f20251ec0b6c119607f162fd` |
| `renders/sw16-light-394-muy-grande.png` | Claro · 394 dp · Muy grande | 900×1172 | `f7e9c0b93a30a15160b69925b733070799727ce9f421a96a785661947b9310c2` |
| `renders/sw16-dark-360-muy-grande.png` | Oscuro · 360 dp · Muy grande | 832×1172 | `8b11260bae14f46195f77e8b00095dcf4b750b73967a7b30070ab3b8ef039d11` |
| `renders/sw16-dark-394-muy-grande.png` | Oscuro · 394 dp · Muy grande | 900×1172 | `260a13d22219e5f815ce12ba4525663dfe333296390668fe5a79388b1a54b0d9` |
| `renders/sw16-light-360-muy-grande-teclado.png` | Claro · 360 dp · Muy grande · teclado ilustrativo | 832×1172 | `dbc88bd4304961bd5d1b5f43ec2392c2ba50b64d58c32a10a2c37dfcf5a1282b` |

## Triple chequeo por hash final

Los tres pases están completos sobre los cinco hashes de arriba. B6 fue sustituida por B7 desde la solicitud posterior de Marcos; por eso las revisiones anteriores de B6 no se reutilizan.

| Pase | Responsable | Alcance | Dictamen |
| --- | --- | --- | --- |
| Autor técnico | ChatGPT · Sesión 2 | Reabrió los cinco PNG finales y cotejó hash, legibilidad, contenido y correcciones | PASS; alcance de archivo PNG |
| Editorial independiente | `/root/sw16_editorial_review` · 2026-12-01 | Abrió los cinco PNG; cotejó jerarquía, rótulos, filas, B7 y recortes | PASS en los cinco como comparación; B7 no se recomienda para producción tal como está |
| Producto independiente | `/root/sw16_product_review` · 2026-12-01 | Abrió los cinco PNG y revisó destinos, anchos, selección, teclado y touch targets dibujados | PASS visual en los cinco; acciones/runtime/app/teléfono no verificadas |

Las imágenes son composiciones de revisión generadas con Python/Pillow, fotos WebP locales y fuentes del repositorio; no son capturas de navegador, app ni móvil. Los nombres accesibles completos de B7 están en el código del prototipo HTML; no se pueden deducir del PNG. La quinta lámina simula teclado y posición desplazada; no acredita scroll real ni teclado del sistema. Los botones de navegación del HTML permiten cambiar el estado visual y conservan el nombre completo accesible, pero no abren rutas.

## Medición y autoevaluación

- Colores de texto/acento medidos contra superficies principales: mínimo 5.35:1 en claro y 8.54:1 en oscuro para las parejas medidas. No sustituye prueba de fronteras/estados en app.
- A: cinco destinos globales (~72 dp por destino a 360), barra de ~75 dp; la fila contextual tiene 57–59 dp de alto y ≥90 dp por columna. Etiquetas 16–18 px.
- B7: siete destinos globales (~49 dp útiles por columna a 360, ~54 dp a 394), barra de 72–75 dp; etiquetas compactas 12–13 px. La celda activa tiene superficie, borde, texto y subrayado.
- Teclado: el ejemplo muestra «Resumen · contenido desplazado» y «Tus comidas» con las barras arriba del teclado ilustrativo.
- Las primeras maquetas B6 y B7 históricas incluían cifras de macros no respaldadas. Sus páginas ahora avisan que están sustituidas y enlazan a esta comparación, sin mostrar las cifras como válidas.
- La revisión de cada pieza se inicia releyendo skill `7b6b94e9…`, recordatorio `f49e0ed8…`, prompt maestro `c358f09f…`, auditoría `5fa85dd3…` y prompt por pieza `fb083c44…`.

Faltan la elección de Marcos entre A y B7, la decisión de Pequeña/Normal de SW-14, la implementación posterior y las pruebas reales de app/dispositivo. Ninguno de esos estados se presume por la aprobación de una maqueta.


## C · nueva candidata después de la pregunta de Marcos

Marcos planteó que cada destino abra un área con opciones específicas y preguntó por la función del botón central. Se preparó una tercera opción en [`CONCEPTO-C.md`](./CONCEPTO-C.md): cinco destinos y una sola barra persistente; Inicio fijo al centro y Atrás separado en cabecera. El registro de comida se reubicaría como acción de Inicio/Comidas y Ajustes seguiría en el engranaje.

Los renders finales son claro/oscuro a 360/394 dp. Hashes, medidas dibujadas, autoría y revisiones independientes están registrados en `CONCEPTO-C.md`. El triple chequeo de autor, editorial y producto pasó sobre los mismos cuatro hashes finales. Las revisiones independientes detectaron y bloquearon una duplicación de «Añadir comida»; se quitó la segunda instancia y ambos agentes dieron PASS en las exportaciones corregidas. Los estados de texto final constan en `CONCEPTO-C.md`. No se tocó `src/`, no hay rutas funcionales y la pantalla de Inicio no está mostrada en esta lámina. La elección de Marcos sigue pendiente entre A, B7 y C.
