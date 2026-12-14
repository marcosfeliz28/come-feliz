# Reentrega A→F · evidencia de las 32 correcciones

Fecha: 2026-12-14. Alcance de borrador: WC1–WC5, FAQ y cuatro PNG. No se publicó, integró, envió ni activó nada; no se usaron créditos ni generación de personas.

| # | Estado | Prueba verificable |
|---:|---|---|
| 1 | CORREGIDO EN RONDA 2 | La marca anterior «HECHO» era incorrecta. Ahora WC1 y los cuatro PNG muestran «21 días» y el plan se llama «Reto de 21 días»; cero «28». Decisión de Marcos del 14-dic. |
| 2 | CORREGIDO Y PROBADO EN RONDA 2 | La marca anterior «HECHO» respaldaba una decisión ya vencida. WC4 y WC5 ahora describen el «clip de la biblioteca (generado con IA, autorizado por Marcos)» solo dentro del teléfono; R09/C05 = Sí y cero bloqueos pendientes. Ningún material generado se llama real. |
| 3 | HECHO | `FAQ.07.A` usa `/delete-account` y `/privacy`; `/data` queda solo en `FOOTER.LEGAL` (ES/EN). |
| 4 | HECHO | WC1 y las cuatro maquetas dicen `160+ ejercicios`; cero `58`; WC1 incluye el hueco del número de videos publicado. |
| 5 | HECHO | `FAQ.05.A` contiene el texto literal sobre Marcos y el límite médico/nutricional, sin atribuir un rol no confirmado a Génesis. |
| 6 | HECHO | WC1 incorpora `PLANS.FOOD.BODY` y `.NOTICE` como propuestas; el aviso está junto al plan en los cuatro PNG. |
| 7 | HECHO | Inspección visual 4/4: footer noche, columnas Producto/Ayuda/Legal, rutas y aviso completo legible. |
| 8 | HECHO | WC2 muestra selector 4/8/12 identificado como del Plan con coach, 5 planes, 5 botones, «Consultar precio», cero cifras de precio, aviso de alimentación, compra próxima y pie de lanzamiento. |
| 9 | HECHO | En 390 se ven barra móvil, FAQ 06, formulario y menú abierto; FAQ y formulario también están en 1440. |
| 10 | CORREGIDO EN RONDA 2 | La marca anterior «HECHO» exageraba el resultado. Ahora las cifras semanales se leen en ambos anchos, las marcas miden al menos 14 px, el caso dice «material real pendiente» y el JSON contiene 4/8/12 semanas. |
| 11 | HECHO | WC2 contiene cuerpos de Método y Áreas, dos nombres con rol confirmado de Marcos, etiqueta de chat futuro, paso 4 con CTA y descarga. Búsqueda visual: ningún rótulo «pendiente» dentro de WC2. |
| 12 | HECHO | La FAQ 1.0 declara destino «ficha y `/support`», excluye la portada y alinea las respuestas 2/10 con WC1. |
| 13 | CORREGIDO EN RONDA 2 | La marca anterior «HECHO» no estaba respaldada. Se inspeccionaron de nuevo los cuatro PNG reales: hero, método, planes y folios quedan dentro de 20–370 y 72–1368, sin retirar elementos. |
| 14 | EJECUTADO PARCIAL, LÍMITE DOCUMENTADO | Se restituyó el hueco neutro a sangre y el velo real `fill-opacity="0.7"`, visible en cuatro PNG. **NO EJECUTADO:** foto del plato, porque no existe una fuente autorizada; no se inventó ni sustituyó. |
| 15 | HECHO | «Empieza la tuya» y «Avísame» son botones de contorno bosque 1,5 px sin relleno; los CTA de acción usan terracota. |
| 16 | CORREGIDO EN RONDA 2 | La matriz anterior llamaba bento a una rejilla regular. Ahora las celdas tienen anchos y altos distintos; la zona del menú es 48×48 y Descarga incluye ícono en ambos anchos. |
| 17 | CORREGIDO Y PROBADO EN RONDA 2 | Las 174 claves cubren también los rótulos visibles, líneas partidas, folios, menú, badges y columnas del footer. Hero, cuerpos, avisos, FAQ y enrutamiento coinciden; la ruta completa termina en `soporte@comefeliz.app`. |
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
| 32 | CORREGIDO Y PROBADO EN RONDA 2 | La prueba anterior dependía de ImageMagick y no demostraba el render. Ahora `package-lock.json` fija Sharp; procesos nuevos resuelven cada familia/peso a los TTF versionados; recortes decodificados A/B cambian 16,408 % (titular serif) y 16,080 % (cuerpo sans), con 0 % fuera de la familia objetivo. El generador falla al retirar cualquiera de los TTF y `npm ci && node verify.js` pasa en copia limpia con PNG idénticos byte a byte. |

## Huellas de la exportación visual

- `lanzamiento-390.png`: `aedb6ac86309f55d63f6ee517150e14c0115f0499960977e379f824c6c7623a1`
- `lanzamiento-1440.png`: `e91a86da89f0e594aaf6e7d9cc08547dc0f5e427cf0b0399177ce1b0a002d7a8`
- `confirmado-390.png`: `cfe6d9ece667a5f5bdc97a31ec05053799152be496572ab7db0fdc504222bb42`
- `confirmado-1440.png`: `1f5504bc742812c8fd4da4c71f2a46103765361da6b48d2f6b567000d8b8cde0`

## Resultado de pruebas

- Visual: PASS 4/4, con el límite del punto 14.
- Tipografía: PASS; Source Serif 4 e IBM Plex Sans difieren de una muestra con tipografía de reserva.
- Reproducción: PASS en copia limpia, cuatro archivos idénticos por bytes.
- Activación externa: ninguna; precios y WhatsApp solo aparecen en el juego confirmado, rotulados como borrador/no publicar/sin enlace.
