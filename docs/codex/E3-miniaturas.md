# Etapa 3: miniatura de la posición inicial, con el nombre del ejercicio

## Objetivo
Cada ejercicio de la etapa 2 tiene una imagen pequeña que muestra cómo empieza, para reconocerlo rápido al armar la rutina.

## Estilo
El ya aprobado por Marcos en `docs/ENCARGO_CHATGPT_IMAGENES_EJERCICIOS.md` (mismo hombre, ropa morada, fondo azul marino,
vista lateral, músculo que trabaja con brillo magenta). Solo versión de hombre. Sin texto dentro de la imagen: el nombre lo
pone la app debajo. No uses Higgsfield ni gastes créditos de ningún servicio.

## Qué entregar
1. `assets/exercises/thumbs/<id>.webp`, cuadrada, 256 × 256, menos de 30 KB, la **posición inicial**.
2. `src/data/exerciseThumbs.ts` (mapa id → `require`), generado por un script en `scripts/`.
3. Componente `ExerciseThumb` (ya existe `src/components/ExerciseThumb.tsx`: amplíalo) que usa la miniatura si existe y si
   no la imagen actual, con el nombre debajo.
4. Orden: primero los 20 de cada parte (etapa 2), luego el resto.

## Criterios de aceptación
- Prueba: cada ejercicio de las listas de 20 por parte tiene miniatura.
- La app no crece más de 15 MB por las miniaturas (anota el tamaño total en «Avance»).
- Marcos aprueba una muestra de 10 en la sala antes de hacer el resto.

## Avance
- [ ] Pendiente
