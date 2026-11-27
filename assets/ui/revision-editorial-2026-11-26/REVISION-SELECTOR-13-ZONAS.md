# Selector editorial de 13 zonas · revisión de Marcos

Prototipo editable: [selector-13-zonas.html](selector-13-zonas.html). Seis capturas 390 × 844 y dos de control 320 × 700, todas a escala 2, con imágenes existentes. **No aprobado ni conectado a la app.** El enlace Atlas 3D abre el visor real `assets/atlas/atlas.html`; este selector no lo sustituye. Los botones y la navegación de esta maqueta son una especificación visual, no rutas integradas.

| Vista | Imagen HD |
| --- | --- |
| Frente, Pectorales, claro | [selector-frente-claro.png](renders/selector-frente-claro.png) |
| Frente, Pectorales, oscuro | [selector-frente-oscuro.png](renders/selector-frente-oscuro.png) |
| Espalda, Dorsales, claro | [selector-espalda-claro.png](renders/selector-espalda-claro.png) |
| Espalda, Dorsales, oscuro | [selector-espalda-oscuro.png](renders/selector-espalda-oscuro.png) |
| Frente, Deltoides, claro | [selector-deltoides-claro.png](renders/selector-deltoides-claro.png) |
| Espalda, Glúteos, oscuro | [selector-gluteos-oscuro.png](renders/selector-gluteos-oscuro.png) |
| Frente, Pectorales, claro, 320 px | [selector-frente-claro-320.png](renders/selector-frente-claro-320.png) |
| Espalda, Dorsales, oscuro, 320 px | [selector-espalda-oscuro-320.png](renders/selector-espalda-oscuro-320.png) |

Contiene los trece IDs reales de `MUSCLES` y 26 fuentes de foto/medallón. Los 26 archivos existen. Cada cara muestra ocho zonas y el contador distingue «8 zonas visibles» de «13 en total». Pectorales y Dorsales emplean imágenes aprobadas e integradas; Deltoides y Glúteos, originales aprobados. Las piezas de Oblicuos, Lumbares y Cuádriceps son candidatas de revisión y **no pasan a Claude** por aparecer en el prototipo. Lumbares muestra la falta de ejercicios específicos verificados. Los medallones de Deltoides y Glúteos se redujeron para dejar libre la mancuerna y la cara; Dorsales coloca el medallón al lado sin cubrir a la atleta.

Se abrieron visualmente las ocho capturas y se comprobó tamaño, integridad de fuentes, nombre de zona y recorte de las cuatro composiciones distintas. El supervisor detectó texto inferior a 16 px, proximidad del medallón de Deltoides a la mancuerna y lista tapada por la barra: se corrigieron en el HTML y se reexportaron las capturas. A 320 px la lista desplaza dentro del área sobre la barra fija; Registrar conserva botón central y etiqueta accesible, con solo «+» visible para evitar choque de nombres. No hubo prueba en teléfono, navegación real ni validación anatómica clínica. Cero créditos de Higgsfield, cero generación de video y cero fotografías nuevas.

Actualización: [26 vistas de las 13 zonas en claro y oscuro](REVISION-CUERPO-26-VISTAS.md). El medallón de Oblicuos ahora queda a la derecha, sin cubrir la cara.
