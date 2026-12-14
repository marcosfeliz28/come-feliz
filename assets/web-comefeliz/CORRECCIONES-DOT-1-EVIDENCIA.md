# Reentrega A→F · evidencia de las 32 correcciones

Fecha: 2026-12-14. Alcance de borrador: WC1–WC5, FAQ y cuatro PNG. No se publicó, integró, envió ni activó nada; no se usaron créditos ni generación de personas.

| # | Estado | Prueba verificable |
|---:|---|---|
| 1 | HECHO | `WC1-TEXTOS.md`: `AREA.CHALLENGES.METRIC` conserva un hueco sin cifras y `PLANS.CHALLENGE` es «Reto»/«Challenge»; el generador no asigna duración al reto. Búsqueda literal: cero `28 días`, `28-day`, `21 días`, `21-day` en WC1 y generador. |
| 2 | HECHO | `WC4-GUION-RODAJE.md` bloquea R09 y lo nombra «clip de la biblioteca (pendiente de decisión)»; `WC5-CAPTURAS-REALES.md` tiene la columna de persona generada completa en 7/7 filas y fija C03 como imagen estática. Ningún material de biblioteca se llama real. |
| 3 | HECHO | `FAQ.07.A` usa `/delete-account` y `/privacy`; `/data` queda solo en `FOOTER.LEGAL` (ES/EN). |
| 4 | HECHO | WC1 y las cuatro maquetas dicen `160+ ejercicios`; cero `58`; WC1 incluye el hueco del número de videos publicado. |
| 5 | HECHO | `FAQ.05.A` contiene el texto literal sobre Marcos y el límite médico/nutricional, sin atribuir un rol no confirmado a Génesis. |
| 6 | HECHO | WC1 incorpora `PLANS.FOOD.BODY` y `.NOTICE` como propuestas; el aviso está junto al plan en los cuatro PNG. |
| 7 | HECHO | Inspección visual 4/4: footer noche, columnas Producto/Ayuda/Legal, rutas y aviso completo legible. |
| 8 | HECHO | WC2 muestra selector 4/8/12 identificado como del Plan con coach, 5 planes, 5 botones, «Consultar precio», cero cifras de precio, aviso de alimentación, compra próxima y pie de lanzamiento. |
| 9 | HECHO | En 390 se ven barra móvil, FAQ 06, formulario y menú abierto; FAQ y formulario también están en 1440. |
| 10 | HECHO | WC3 muestra una cifra por plan, precio semanal donde aplica, cinco marcas «referencia, no publicar», banda superior, huecos de tiendas y ficha vacía. Los botones conservan el texto requerido pero añaden «borrador sin enlace»; no hay teléfono ni destino. README declara folios 01–06. |
| 11 | HECHO | WC2 contiene cuerpos de Método y Áreas, dos nombres con rol confirmado de Marcos, etiqueta de chat futuro, paso 4 con CTA y descarga. Búsqueda visual: ningún rótulo «pendiente» dentro de WC2. |
| 12 | HECHO | La FAQ 1.0 declara destino «ficha y `/support`», excluye la portada y alinea las respuestas 2/10 con WC1. |
| 13 | HECHO | Inspección visual final de los cuatro PNG: no hay recortes, solapes ni texto fuera de los márgenes; se corrigieron hero, título de Áreas, coaches, filas de planes, botones y avisos. |
| 14 | NO PROBADO | El hero conserva composición a sangre, zona superior libre y velo noche representado; no existe en el encargo una foto autorizada del plato con la que probar recorte 4:5 y opacidad efectiva. No se inventó ni generó una. |
| 15 | HECHO | «Empieza la tuya» y «Avísame» son botones de contorno bosque 1,5 px sin relleno; los CTA de acción usan terracota. |
| 16 | HECHO | Antetítulo 05 en bosque, divisores de noche al 14 %, bento y display 104 px en 1440 están codificados en `maquetas/generate.js`. |
| 17 | HECHO | Hero, cuerpos, avisos, FAQ visible y enrutamiento del formulario se alinearon con las claves de WC1; la ruta completa termina en `soporte@comefeliz.app`. |
| 18 | HECHO | `HERO.SUPPORT` y `DOWNLOAD.TAGLINE` contienen los literales ES/EN y se ven en maquetas. |
| 19 | HECHO | `AREA.CHALLENGES.BODY`: «Retos y planes con coach.» / «Challenges and coaching plans.». |
| 20 | HECHO | `FORM.ROUTING` contiene el texto completo ES/EN y la maqueta muestra el destino de soporte. |
| 21 | HECHO | `FORM.PRIVACY` usa el literal ES/EN y `/privacy`, separado de `/data`. |
| 22 | HECHO | `FORM.GOAL` y sus cuatro opciones ES/EN están en WC1; las cuatro opciones ES se ven en 390 y 1440. |
| 23 | HECHO | WC1 separa `PLANS.FOOT.LAUNCH` y `.PRICED`; WC2 y WC3 muestran el correspondiente. |
| 24 | HECHO | `METHOD.TITLE`, `AREAS.TITLE` EN y `FAQ.06.Q` coinciden con los literales pedidos. |
| 25 | HECHO | `HERO.MEDIA` y `METHOD.PORTRAITS` son huecos `[DATO DE MARCOS: …]`; no se generaron retratos. |
| 26 | HECHO | WC1 incluye CTA WhatsApp, precio semanal, 1 mes, plantilla de mensaje, aviso de lanzamiento, reproducir video, metadatos y 10 textos alternativos. |
| 27 | HECHO | Tabla WC1 completa con recuento ES/EN; `FOOTER.LANGUAGE` = `2 / 2`. |
| 28 | HECHO | WC4 R06 contiene literalmente la condición de participante adulto y cesión de imagen completa. |
| 29 | HECHO | WC4 Preparación usa la comprobación de compilación y fallback, sin instruir cambios de ajustes. |
| 30 | HECHO | WC4 añade «Imprescindible para lanzar», composición R01, adultos 18+, foto ≥3000 px y R02 1200×630. |
| 31 | HECHO CON DATOS PENDIENTES | WC5 añade ruta, reparto C01/C03/C06/C07, mismo dispositivo/proporción y decisión EN. Las rutas concretas y la presencia de persona generada siguen `POR COMPROBAR` hasta captura; no se inventaron. |
| 32 | HECHO | Fuentes versionadas, un generador con `--juego`, precios en JSON aparte y `verify.js`. `node assets/web-comefeliz/maquetas/verify.js` = PASS. Copia limpia regenerada: los cuatro PNG coinciden byte a byte; el código no contiene `/tmp`. |

## Huellas de la exportación visual

- `lanzamiento-390.png`: `2700dc9057c4da6f79bd2e2f83b8775c25a0bac0a45a811e2afdf74991b3989e`
- `lanzamiento-1440.png`: `80d47e54d39ba28c119499a0533464618040c74a25859c8a501f4228c9b8b94e`
- `confirmado-390.png`: `cd2b3b193bb0a35b758cad9cc7d1d6e23277ca0e72e8b7c8ec757ab4dfda5ee7`
- `confirmado-1440.png`: `f9c237175cfd0208900a7c60376a2e8de5ecd768bbc1453f1d0584d71d6ad0dd`

## Resultado de pruebas

- Visual: PASS 4/4, con el límite del punto 14.
- Tipografía: PASS; Source Serif 4 e IBM Plex Sans difieren de una muestra con tipografía de reserva.
- Reproducción: PASS en copia limpia, cuatro archivos idénticos por bytes.
- Activación externa: ninguna; precios y WhatsApp solo aparecen en el juego confirmado, rotulados como borrador/no publicar/sin enlace.
