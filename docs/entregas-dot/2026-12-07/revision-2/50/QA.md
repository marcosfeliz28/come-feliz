# Punto 50 · Evidencia reproducible

- Node v24.22.3: el `parsePlanContent` original (`c18e8ead0895be60ec6daa8202bfd4cc67e7d150`) devolvió los 12 payloads íntegros. El validador revisó también gramajes, valores del catálogo, límites de ejercicios, equivalencia ES/EN, bloques y diversidad de las rutinas.
- 168 días de menú con ingredientes diferenciados (336 filas al incluir ambos idiomas). Desvío máximo real sobre kcal reportadas: 4,649%; Aumento supera Secado en cada día emparejado por 22,99–26,32%. Resultado: PASS.
- Fuentes: candidata-9 identificada por commit y árbol en `datos-validacion.json`; el parser, los límites y los alimentos coinciden con los blobs de la rama Claude utilizados en las pruebas. Para el catálogo de ejercicios cambia el blob íntegro; la comparación aplicable es el subconjunto de 31 filas `[id,nivel,nombre,nombre_en]` ordenadas por ID: SHA-256 `366dbd4ad1db8d4e20eb8cc291c6e98b07f1c0dfd6971fa9a3f6dc894a1af48c`.
- Pruebas omitidas: carga desde la interfaz de la Central, vista en ZTE, conversión de los días a «Mis rutinas», automatización para ciclos de ocho semanas, revisión nutricional humana y material audiovisual no señalado. Nada integrado ni publicado.
