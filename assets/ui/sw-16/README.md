# SW-16 · Navegación inferior

Comparación previa a programación. La maqueta vigente es [`index.html`](./index.html), con las exportaciones PNG en `renders/` y los hashes/revisiones en [`REVISION.md`](./REVISION.md).

- **A — recomendada:** cinco destinos principales y una segunda fila contextual. Macros, Ejercicios, Planes y Coach se subdividen; Registrar no añade otra fila.
- **C — propuesta nueva a partir de la consulta de Marcos:** cinco destinos (Macros, Ejercicios, Inicio central, Planes y Coach); controles de cada área aparecen dentro de sus páginas, sin una segunda barra fija. Inicio siempre regresa al comienzo y Atrás queda arriba en las páginas internas. Registrar pasa a ser una acción desde Inicio/Comidas; Ajustes sigue en engranaje. Ver [`CONCEPTO-C.md`](./CONCEPTO-C.md) y sus renders. Es candidata, no elegida, no implementada y los cuatro PNG pasaron revisión editorial y de producto por hash. El pase cubre archivo visual, no runtime ni teléfono.
- **B7 — actualización posterior solicitada por Marcos:** siete destinos en una fila: Macros, Progreso, Entrenar, Añadir, Planes, Coach y Ajustes. El ancho medio es ≈49 dp por destino a 360 dp y ≈54 dp a 394 dp; las etiquetas visuales se acortan y quedan por debajo de 16 px. Se mantiene como comparación de espacio, no como propuesta lista para producción.
- El borrador B6 (seis destinos) queda en el historial Git anterior a la solicitud de B7; B7 es la comparación vigente.
- Las fotos de navegación reutilizan los WebP aprobados de `assets/icons/tabs/`. Los nombres completos de B7 se conservan como `aria-label` en el HTML.
- Las exportaciones cubren 360/394 dp, claro/oscuro y «Muy grande»; una quinta muestra aclara la posición de las filas cuando aparece un teclado ilustrativo.
- Aún no hay cambio de `src/`, navegación funcional ni prueba en aplicación/teléfono.
