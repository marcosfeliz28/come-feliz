# Gemini: síntesis de control del dictamen (no literal)

El [dictamen literal de Gemini](https://gemini.google.com/u/1/app/3fee374819db5a9d) está en la conversación privada original, con encabezado «1. Hallazgos P0 y P1» y cierre «FIN INFORME FINAL». La conversación y el cierre completo se verificaron; el dictamen íntegro no se transfirió a GitHub. Los archivos `GEMINI-B01.md` a `GEMINI-B21.md` sí contienen las respuestas de los bloques. La lectura posterior de la rama confirmó 21/21 cierres y 220 IDs únicos y exactos (001–200 y CF-01–CF-20), incluidos 84 con etiqueta literalmente «NO VERIFICABLE» en las filas.

## Qué propone Gemini

- Reporta cero errores confirmados P0/P1. Eleva el 038 (respaldo/recuperación de D1) a P0 **como riesgo, no como fallo demostrado**; ya está vinculado con L1-10. La configuración real y el simulacro no fueron verificados. Entre los riesgos P1 menciona aislamiento entre usuarios/coaches (022, 025 y 029), integridad de las referencias y migraciones (035–037) y continuidad de proveedores (098).
- Como prioridades prácticas aparecen pruebas reales en ZTE y tienda de prueba, revisión de privacidad de tienda y anuncios, conciliación de compras y restauración, aislamiento y recuperación de D1, protección de datos de salud y control de IA. Varios son dependencias de publicación ya aprobadas, no propuestas nuevas. Véanse los 20 grupos en el dictamen original.
- Entre las recomendaciones de bajo esfuerzo incluye chequeo de dependencias circulares, revisar símbolos/librerías no usados, evitar duplicar texto/código, estandarizar copys y componentes, y documentar controles que ya existen. Lista original de 20 grupos en la conversación.
- Reitera decisiones relativas a permisos de coaches, retención y edición del chat, conservación del formulario de salud, grupo de retos, equivalencia de «mes», cómputo en fin de semana y orden de fichas sin etiqueta de evidencia. Es un listado del modelo, **no confirmación** de que sigan abiertas. No se piden credenciales en la sala ni en GitHub; si alguna validación necesita acceso, debe hacerse mediante acceso autorizado al entorno.
- No propuso hallazgos fuera de la matriz. Dictaminó que la revisión estática no establece aptitud operativa/comercial ni autoriza publicar.

## Control previo a decisión de Claude

1. Las puntuaciones y cuentas del dictamen no son fiables sin recalcularlas de las filas. Hay contradicciones visibles en B05, B07, B10, B14 y B18, y hay desajustes de denominadores: p. ej., B19 enumera siete criterios verificables pero dice ocho; B21 enumera ocho y excluye once, dejando un criterio sin sumar a esas categorías.
2. B01 007/009 no debe convertir la gráfica de peso en premium: `src/app/(tabs)/progress.tsx:58–61` distingue el bloqueo FOOD y el peso libre. El dictamen aclara que el peso sigue libre.
3. B17 162 no reabre ATT: DM-08=A es decisión fija, recogida en el dictamen final. Contrastar el texto legal y la binaria sin cambiar la decisión.
4. B16 enumera productos, pero Gemini no verificó las fuentes externas; véase `DOT-ANEXO-FUENTES-B16.md` como verificación independiente de Dot (no reauditoría de Gemini).
5. «No verificable» no significa «no existe». La auditoría solo usó el código filtrado y regeneró cobertura con extractos por bloque. En B21 faltan pantallas o módulos de varias áreas para varias conclusiones. No se ejecutó código ni se probó ZTE, tienda, cobros, cuentas o producción. Antes de sobrevivir al filtro de las 400 anteriores, cada observación requiere cotejo con la rama completa.
