# H3 · Matriz exacta de fotos faltantes

Cotejo realizado el 25 de noviembre de 2026 contra `docs/FOTOS_PARA_CHATGPT_153.md`, `src/components/foodPhotosByFood.ts` y `src/lib/foodPhotoIds.ts` de `claude/expo-calorie-counter-app-8ltevm`.

- Solicitadas: **153 IDs únicos**.
- Registradas: **93**.
- Faltantes exactas: **60**.
- Adicionalmente existen 21 fotos genéricas por tipo en `foodPhotos.ts`; no sustituyen ni se cuentan como los 153 IDs.
- Regla: no regenerar los 93 IDs registrados. Confirmar visualmente archivo, dimensiones y alimento antes de producir/importar cualquiera de los 60.

## Proteínas y básicos · 6

- [ ] `b-salchicha.webp` · faltan thumb 384 y large 1024
- [ ] `b-salmon.webp` · faltan thumb 384 y large 1024
- [ ] `b-sardinas.webp` · faltan thumb 384 y large 1024
- [ ] `b-whey.webp` · faltan thumb 384 y large 1024
- [ ] `b-arroz-integral.webp` · faltan thumb 384 y large 1024
- [ ] `b-pasta.webp` · faltan thumb 384 y large 1024

## Cereales y panes · 4

- [ ] `b-pan-integral.webp` · faltan thumb 384 y large 1024
- [ ] `b-pan-blanco.webp` · faltan thumb 384 y large 1024
- [ ] `b-granola.webp` · faltan thumb 384 y large 1024
- [ ] `b-corn-flakes.webp` · faltan thumb 384 y large 1024

## Lácteos y grasas · 10

- [ ] `b-yogur-natural.webp` · faltan thumb 384 y large 1024
- [ ] `b-yogur-griego.webp` · faltan thumb 384 y large 1024
- [ ] `b-queso-cheddar.webp` · faltan thumb 384 y large 1024
- [ ] `b-queso-amarillo.webp` · faltan thumb 384 y large 1024
- [ ] `b-mantequilla.webp` · faltan thumb 384 y large 1024
- [ ] `b-mayonesa.webp` · faltan thumb 384 y large 1024
- [ ] `b-mantequilla-mani.webp` · faltan thumb 384 y large 1024
- [ ] `b-ketchup.webp` · faltan thumb 384 y large 1024
- [ ] `b-azucar.webp` · faltan thumb 384 y large 1024
- [ ] `b-miel.webp` · faltan thumb 384 y large 1024

## Dulces, snacks y platos · 11

- [ ] `b-chocolate-leche.webp` · faltan thumb 384 y large 1024
- [ ] `b-galletas-dulces.webp` · faltan thumb 384 y large 1024
- [ ] `b-helado-vainilla.webp` · faltan thumb 384 y large 1024
- [ ] `b-galletas-soda.webp` · faltan thumb 384 y large 1024
- [ ] `b-mani.webp` · faltan thumb 384 y large 1024
- [ ] `b-almendras.webp` · faltan thumb 384 y large 1024
- [ ] `b-papitas.webp` · faltan thumb 384 y large 1024
- [ ] `b-papas-fritas.webp` · faltan thumb 384 y large 1024
- [ ] `b-pizza-queso.webp` · faltan thumb 384 y large 1024
- [ ] `b-papa-hervida.webp` · faltan thumb 384 y large 1024
- [ ] `b-pure-papa.webp` · faltan thumb 384 y large 1024

## Vegetales · 13

- [ ] `b-lechuga.webp` · faltan thumb 384 y large 1024
- [ ] `b-tomate.webp` · faltan thumb 384 y large 1024
- [ ] `b-pepino.webp` · faltan thumb 384 y large 1024
- [ ] `b-zanahoria.webp` · faltan thumb 384 y large 1024
- [ ] `b-brocoli.webp` · faltan thumb 384 y large 1024
- [ ] `b-repollo.webp` · faltan thumb 384 y large 1024
- [ ] `b-cebolla.webp` · faltan thumb 384 y large 1024
- [ ] `b-aji.webp` · faltan thumb 384 y large 1024
- [ ] `b-auyama.webp` · faltan thumb 384 y large 1024
- [ ] `b-vainitas.webp` · faltan thumb 384 y large 1024
- [ ] `b-maiz.webp` · faltan thumb 384 y large 1024
- [ ] `b-remolacha.webp` · faltan thumb 384 y large 1024
- [ ] `fr-guineo-maduro.webp` · faltan thumb 384 y large 1024

## Frutas · 16

- [ ] `fr-lechosa.webp` · faltan thumb 384 y large 1024
- [ ] `fr-pina.webp` · faltan thumb 384 y large 1024
- [ ] `fr-china.webp` · faltan thumb 384 y large 1024
- [ ] `fr-sandia.webp` · faltan thumb 384 y large 1024
- [ ] `fr-melon.webp` · faltan thumb 384 y large 1024
- [ ] `fr-manzana.webp` · faltan thumb 384 y large 1024
- [ ] `fr-uvas.webp` · faltan thumb 384 y large 1024
- [ ] `fr-fresas.webp` · faltan thumb 384 y large 1024
- [ ] `fr-chinola.webp` · faltan thumb 384 y large 1024
- [ ] `fr-guanabana.webp` · faltan thumb 384 y large 1024
- [ ] `fr-zapote.webp` · faltan thumb 384 y large 1024
- [ ] `fr-limon.webp` · faltan thumb 384 y large 1024
- [ ] `fr-coco.webp` · faltan thumb 384 y large 1024
- [ ] `fr-aguacate.webp` · faltan thumb 384 y large 1024
- [ ] `fr-guayaba.webp` · faltan thumb 384 y large 1024
- [ ] `fr-nispero.webp` · faltan thumb 384 y large 1024

## Próximo lote propuesto

Primera muestra de **8 individuales**, elegida para cubrir materiales distintos sin duplicar: `b-whey`, `b-salmon`, `b-arroz-integral`, `b-yogur-griego`, `b-mantequilla-mani`, `b-brocoli`, `fr-aguacate`, `fr-pina`. Producir solo tras revisar que ningún archivo huérfano ya cubra esos IDs.
