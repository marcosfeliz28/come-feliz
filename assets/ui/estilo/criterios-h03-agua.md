# H-0.3 · Tratamiento del agua

Estado: **comparativa para revisión; no aprobada**.

Referencia obligatoria: `9C8CFC1E-0904-4217-AF47-C249D3835152.jpeg` de la Biblioteca de Marcos. Se abrió y se usó únicamente el recorte fotográfico principal como referencia privada de Higgsfield; la interfaz no se envió ni se rasterizó.

## Alternativa A · Base gruesa

- Escena editorial: vaso cilíndrico con base pesada, aro definido, refracción natural y condensación visible pero contenida.
- Medidor: vaso simple con escala exterior a intervalos de 500 ml; dato `750 / 2,000 ml` separado y dominante.
- Motivo: ofrece el tratamiento material más evidente, aunque la condensación llama algo más la atención.

## Alternativa B · Cristal sobrio — recomendada

- Escena editorial: base pesada con leve estrechamiento, menisco limpio y reflejos más discretos.
- Medidor: vaso facetado y columna calibrada de 250 ml con marcas mayores a 1 L y 2 L.
- Motivo: combina detalle, profundidad y lectura con menos ruido visual; se acerca mejor al criterio nuevo de Marcos: cristal limpio, natural y sin aspecto plástico.

## Común a ambas

- Inter, fondo mate y paleta bosque/crema/terracota de H-0.3.
- Lectura exacta `750 / 2,000 ml` y acción `+ 250 ml`.
- Alternativa sin movimiento mediante el control de cabecera y `prefers-reduced-motion`.
- HTML/CSS/SVG; solo las escenas editoriales son ráster. No se convirtió la pantalla completa en imagen.

## Alcance de verificación

Revisar visualmente a 390, 768 y 1260 px en tema claro y oscuro; comprobar el avance de 750 a 2,000 ml y el modo sin movimiento. No equivale a prueba en teléfono físico, VoiceOver ni TalkBack.

## Decisión final de Marcos — vaso normal

Las exportaciones `arte-editorial-h03-agua-a.png` y `arte-editorial-h03-agua-b.png` están truncadas desde aproximadamente el primer tercio y no son integrables. La parte visible de A se acerca más a un vaso cilíndrico normal que la B facetada, pero ninguna se usa como final.

Se entregó `arte-editorial-h03-agua-final.webp`: 896 x 1120, RGB, 69,758 B. Es un único vaso cilíndrico transparente, agua limpia, menisco legible, reflejos contenidos, fondo bosque y mesa crema. Pasó revisión visual de archivo completo; no tiene texto, marca ni marca de agua. Job Higgsfield `3078b8f0-21df-4bb4-bce7-f4670c15fc88`, coste 0.75 créditos. El medidor continúa como SVG/código editable; este WebP no rasteriza la interfaz.
