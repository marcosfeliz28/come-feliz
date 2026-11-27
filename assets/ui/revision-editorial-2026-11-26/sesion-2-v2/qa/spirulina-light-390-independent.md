# Auditoría editorial independiente · Espirulina clara

**PASS** · `renders/spirulina-light-390.png` · 780 × 1688 PX · SHA-256 `16059480cc8f04a568b9d33435860f7c528936186ad5f701ff6167a983e13b64`. Auditor A, 27 nov 2026. Exportación 09:51:43 UTC.

- **Composición.** Título y subtítulo identifican el ingrediente y el grupo biológico antes de la imagen. La nota de consulta precede la foto. Pie, encabezado de evidencia y párrafo completo aparecen en esa secuencia y comparten eje izquierdo. El enlace oficial empieza debajo del borde del viewport.
- **Objetos y recorte.** Comparé el PNG con `assets/supplements/webp/spirulina.webp` abierto por separado. La caja cuadrada conserva el cuenco entero, el montículo completo, el polvo disperso y el margen inferior de piedra. El radio de las esquinas afecta solo bordes del fondo. Textura, sombra de apoyo y cerámica conservan la lectura del original. Sin envase, dosis o marca visibles.
- **Tipografía y alcance científico.** La serif diferencia el nombre y «Evidencia». «Limitada» ocupa su propia posición en terracota. El párrafo atribuye a MedlinePlus un posible efecto sobre la presión arterial en algunas personas con hipertensión y explica la insuficiencia de información fiable para otros usos. El pie, fuera de la foto, identifica el carácter ilustrativo y limita la identificación de productos.
- **Controles y continuidad.** En el prototipo, la fuente MedlinePlus y su consulta de 27 nov 2026 siguen al párrafo de evidencia. Se llega también a «Qué es» y a «Precauciones», que incluye contaminación e interacciones. El enlace y las precauciones son accesibles por desplazamiento en las 16 combinaciones probadas de 320/390, ES/EN, ambos temas y escala 100/200 %. La imagen nativa mide 1024² y se muestra cuadrada con `object-fit: contain`. El pie exterior escala de 16 a 32 px sin desbordamiento horizontal.

Inspección de PNG exacto, original y prototipo web local. Candidata visual pendiente de revisión de Marcos. Sin prueba en app, teléfono o impresión física.

## Renovación documental · 11:01:21 UTC

**PASS** sobre el mismo SHA-256, reabierto y verificado en la exportación del 27 nov 2026 a las 11:01:21 UTC. El suplemento de cantidad estudiada queda bajo el primer viewport y los píxeles se conservan. El módulo renovado tiene SHA-256 `d47f65b8bf50449bdbf5028e35a6601c96d364c75f23deb71e36e31405a5126b`.

Comprobé 16 escenarios en 320/390, ambos temas, ES/EN y escala 100/200 %. Leí el objeto original `spirulina.dose` de `src/data/supplements/batch-01.json` de la referencia 191584d y comparé su literal en ambos idiomas y URL con lo renderizado. «Cantidades estudiadas» va después de «Qué es» y antes de «Precauciones». Muestra «Tipo: estudiada», la cantidad para adultos descrita por la fuente y la advertencia de que no es una recomendación personal. Remite a consulta médica y enlaza a MedlinePlus con fecha visible. El bloque es alcanzable por desplazamiento y carece de desbordamiento horizontal. La primera revisión visual antecede a la incorporación de este bloque.
