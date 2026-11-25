# H7 · Inventario de suplementos medido

Fuente: rama `claude/expo-calorie-counter-app-8ltevm`, 25 de noviembre de 2026.

## Catálogo

- 13 archivos `src/data/supplements/batch-01.json` a `batch-13.json`.
- 512 entradas totales.
- Categorías: proteínas 24; aminoácidos 47; vitaminas 38; minerales 54; ácidos grasos 22; rendimiento 30; plantas 191; probióticos 7; otros 99.
- Las 9 categorías tienen imagen registrada.
- 80 suplementos tienen imagen individual registrada en `supplementImages.ts`.
- Faltan como máximo 432 imágenes individuales, sujeto a comprobar archivos huérfanos y duplicados antes de generar.

## Decisión de lote

No generar el catálogo completo todavía. Primero:

1. comprobar que las 9 imágenes de categoría cargan;
2. auditar visualmente las 80 imágenes ya registradas;
3. detectar archivos existentes no registrados;
4. producir una muestra por familia que realmente falte;
5. conservar whey y no inventar dosis, efectos ni evidencia.

Estado: **inventario y muestra de interfaz; no integrado**.