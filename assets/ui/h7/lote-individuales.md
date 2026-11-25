# H7 · Iconos de categorías y siguiente lote individual

## Iconos entregados

Nueve SVG separados, transparentes, viewBox 64, sin texto ni marca: `proteinas`, `aminoacidos`, `vitaminas`, `minerales`, `acidos-grasos`, `rendimiento`, `plantas`, `probioticos` y `otros`. Conservan bosque, crema y terracota. Son interfaz vectorial; Claude puede conectarlos por los IDs actuales sin rasterizarlos.

Nota de mapeo: el ID de datos `acidos_grasos` usa el archivo visual `acidos-grasos.svg`.

## Cotejo

Comparación exacta de los 512 IDs de `batch-01.json` a `batch-13.json` contra las 80 entradas actuales de `SUPPLEMENT_PHOTOS`: quedan 432 sin foto individual. Los ocho candidatos siguientes están ausentes del registro.

## Lote pequeño propuesto · 8 individuales ausentes

1. `collagen-peptides` — péptidos sin envase, polvo neutro.
2. `vitamin-d` — fuente alimentaria natural y luz, sin cápsulas marcadas.
3. `magnesium` — semillas y hojas verdes, sin dosis.
4. `l-theanine` — hojas de té, sin marca.
5. `evening-primrose-oil` — flores y aceite en cuenco.
6. `spirulina` — polvo verde en plato pequeño.
7. `valerian` — raíz y hojas.
8. `electrolytes` — minerales y agua limpia, sin texto ni cifra.

Antes de generar: comprobar también archivos huérfanos en `assets/supplements/thumbs/` y `assets/supplements/webp/`. Si un par 384/1024 ya existe y es válido, se registra y se omite. Sin envases, marcas, textos ni cifras de dosis. No se han generado aún estas ocho imágenes.
