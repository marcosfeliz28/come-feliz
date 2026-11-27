# Auditoría editorial independiente · Espirulina oscura

**PASS** · `renders/spirulina-dark-390.png` · 780 × 1688 px · SHA-256 `817a154631f13a2c3cf2ae48bbce16141f822249398e951ea476b949e82e6a03`. Auditor A, 27 nov 2026. Exportación 09:54:27 UTC.

- **Composición.** La cabecera discreta deja el primer nivel al ingrediente. La identificación como cianobacteria y el aviso de consulta preceden la foto. El texto de evidencia está entero en el primer viewport.
- **Objetos, encuadre y materiales.** El original cuadrado conserva el borde del cuenco, la base sombreada, el montículo y el polvo disperso. El fondo verde se distingue del bosque oscuro de la interfaz por luz y textura. La piedra, el arco terracota y la cerámica crema mantienen detalle.
- **Tipografía y alcance.** Subtítulo y pie exterior en el tono secundario se leen con claridad. «Evidencia» en serif crema y «Limitada» en terracota ofrecen dos niveles diferenciados. El párrafo atribuye su alcance a MedlinePlus y conserva la incertidumbre. El pie explicita la función ilustrativa. Sin marca, cifra de dosificación ni promesa de beneficio.
- **Controles y continuidad.** El enlace que asoma al pie continúa por desplazamiento con la fecha de consulta, definición y precauciones. El cotejo DOM de ambas 320/390, ES/EN y escala 100/200 % incluyó este tema y comprobó caja cuadrada, pie de 16/32 px y alcance de la fuente y las precauciones sin desbordamiento horizontal.

Inspección de PNG y prototipo web local. Candidata para revisión de Marcos. Sin prueba de app, teléfono o impresión física.

## Renovación documental · 11:02:49 UTC

**PASS** sobre el mismo SHA-256. Abrí la exportación de las 11:02:49 UTC, comparé sus bytes con la imagen histórica y comprobé que el cuenco, el pie y la lectura de evidencia conservan su encuadre. El módulo actualizado `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b` añade el bloque después de la definición, por debajo del viewport.

El pase web independiente de 16 variantes, incluida oscura ES de 390 px, cotejó «Cantidades estudiadas» y «Tipo: estudiada» y el texto literal de `spirulina.dose` en `src/data/supplements/batch-01.json`. La cantidad allí descrita para adultos conserva rango y duración. Se identifica el carácter de dato estudiado, se remite a consulta médica y se conserva el enlace oficial MedlinePlus y su fecha. Verifiqué que la sección precede a las precauciones y es accesible con desplazamiento, incluso con texto 200 % y sin exceso horizontal.
