# H7 · Inventario de suplementos medido

Fuente: rama `claude/expo-calorie-counter-app-8ltevm`, 25 de noviembre de 2026.

## Catálogo

- 13 archivos `src/data/supplements/batch-01.json` a `batch-13.json`.
- 512 entradas totales.
- Categorías: proteínas 24; aminoácidos 47; vitaminas 38; minerales 54; ácidos grasos 22; rendimiento 30; plantas 191; probióticos 7; otros 99.
- Las 9 categorías tienen imagen registrada.
- 81 suplementos tienen imagen individual registrada en `supplementImages.ts`; `spirulina` ya está incluida.
- Faltan 431 imágenes individuales. No hay archivos huérfanos ni pares incompletos en la rama visual.
- QA de archivo: 180 WebP comprobados (81 pares individuales + 9 pares de categoría), todos RGB y con dimensiones correctas 1024/384; 0 errores.

## Decisión de lote

No generar el catálogo completo todavía. Primero:

1. comprobar que las 9 imágenes de categoría cargan;
2. auditar visualmente las 81 imágenes ya registradas;
3. detectar archivos existentes no registrados;
4. producir una muestra por familia que realmente falte;
5. conservar whey y no inventar dosis, efectos ni evidencia.

Estado: **inventario y muestra de interfaz; no integrado**.
