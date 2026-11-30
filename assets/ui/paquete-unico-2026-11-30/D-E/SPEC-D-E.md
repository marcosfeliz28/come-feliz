# Come Feliz · D + E · especificación editorial

Estado: **candidatas para revisión**, no integradas ni probadas en tienda o teléfono.

## Referencias y procedencia

- Dirección material: `docs/ref-disenos/referencia-claude-A.jpg` y `referencia-claude-B.jpg` del checkout `come-feliz-chatgpt`; se usaron solo como referencia visual y no se modificaron ni recortaron.
- Marca: `assets/ui/marca-v3/produccion-C/C-cf-tenedor-1024.png`.
- Fotografía de bienvenida: `assets/ui/revision-editorial-2026-11-26/aprobados/06-caminata.png`.
- Fotografía de comida: `assets/ui/revision-editorial-2026-11-26/aprobados/07-plato-dominicano.png`.
- Fotografía de movimiento: `assets/ui/revision-editorial-2026-11-26/aprobados/08-carrera.png`.
- Pantallas de tienda: `assets/ui/revision-editorial-2026-11-26/aprobados/01-hoy-claro.png` y `assets/ui/revision-editorial-2026-11-26/03-progreso-oscuro.png`.
- No contiene marcas comerciales, logos de terceros ni fotografías externas nuevas.

## D1 · Bienvenida

- Archivo claro: `D1-bienvenida-390x844@2x.png`.
- Pareja oscura: `D1-bienvenida-dark-390x844@2x.png`.
- Evidencia responsiva: `D1-bienvenida-light-preview-320x700.png` y `D1-bienvenida-dark-preview-320x700.png`.
- Lienzo principal: 780 × 1688 px; representación @2× de 390 × 844 dp.
- Retícula principal: margen lateral 21 dp; imagen principal 352 × 284 dp; tarjetas de elección de 348 × 87 dp; CTA de 348 × 51 dp.
- Tipografía: Source Serif 4 para el titular y preguntas; IBM Plex Sans para cuerpo, opciones y acción.
- Tamaño funcional equivalente: cuerpo, opciones y CTA ≥16 dp; controles ≥48 dp. Para implementación, conservar el texto como código y no reducirlo para replicar el raster.
- Contenido: no hay opción preseleccionada; el radio vacío es deliberado. La foto, las opciones y el CTA deben permanecer editables en la app.
- Activos de las opciones: recortes de fotografías aprobadas de carrera y plato dominicano, no iconos planos.
- A 320 × 700, la composición se recompone: título en dos líneas, tarjetas de 78 px y CTA de 48 px; no se obtiene reduciendo el raster de 390.

## D2 · Escena editorial

- Máster: `D2-escena-bienvenida-1290x2796.png`.
- Recorte móvil: `D2-escena-bienvenida-crop-780x1688.png`.
- Evidencia móvil: `D2-escena-bienvenida-preview-320x700.png`.
- Encuadre: misma fotografía aprobada de caminata, con campo de lectura inferior y gradación bosque sobria. No altera anatomía ni identidad.
- El wordmark usa una placa bosque translúcida con borde crema tenue; mantiene lectura sobre el cielo claro sin añadir halo ni alterar la fotografía.
- Uso recomendado: arte editorial o fondo de campaña; no sustituye la pantalla de bienvenida funcional.
- Zona segura de texto: 6 % lateral; 18 % inferior. Mantener cabeza, manos y apoyo del cuerpo sin superposición.

## E1 · Feature graphic

- Archivo: `E1-feature-graphic-1024x500.png`.
- Tamaño: 1024 × 500 px.
- Composición: marca y promesa editorial a la izquierda; plato dominicano aprobado a la derecha.
- Texto: breve, sin afirmaciones médicas o resultados garantizados.

## E2 · Marcos de tienda

- `E2-tienda-frame-1320x2868.png`: formato vertical alto, tema claro, pantalla Hoy.
- `E2-tienda-frame-1080x1920.png`: formato 9:16, tema oscuro, pantalla Progreso.
- Ambos usan capturas aprobadas dentro de un marco físico neutro, sin fingir una prueba de tienda.
- La miniatura del plato es un acento editorial secundario; puede retirarse si una plataforma exige una captura sin decoraciones.
- Fuente editable: `render_de.py`; los textos, tamaños, colores y activos se pueden cambiar sin regenerar fotografía.

### Seis titulares ES propuestos

1. **Tu nutrición, clara cada día.**
2. **Entrena con una guía que se entiende.**
3. **Convierte tus avances en constancia.**
4. **Agua, comida y movimiento, en un solo vistazo.**
5. **Planifica mejor. Vive a tu ritmo.**
6. **Bienestar real, hecho para tu ritmo.**

No implican resultados garantizados ni servicio médico. La selección final y sus traducciones quedan pendientes de aprobación.

## Paleta

- Bosque: `#183E33`; bosque oscuro: `#10201B`.
- Crema: `#F7F2E8`; crema secundaria: `#EFE3CC`.
- Terracota: `#B74426`; salmón oscuro: `#E87A5C`.
- Dorado de borde físico: `#C8A56A`.

## Límites verificados

- Son archivos de revisión estática. No acreditan animación, interacción, accesibilidad real, publicación ni prueba en teléfono.
- La interfaz debe implementarse como código; los PNG no se usan como pantalla plana.
- Antes de integración, Claude debe comprobar recortes de tienda, requisitos vigentes de plataforma, texto ampliado y ambos temas en dispositivo.
