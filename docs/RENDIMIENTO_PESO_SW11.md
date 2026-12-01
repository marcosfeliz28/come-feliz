# SW-11 · Peso y rendimiento de la app de tienda

Fecha: 1 dic 2026. Commit medido: `f2ff36dc`. Plataforma de exportación: Android, producción, sin RepDB.

## Medición reproducible

Se ejecutó una exportación limpia (`expo export --platform android --clear`) y se midieron sus archivos antes de comprimir:

| Parte | Tamaño |
|---|---:|
| Exportación completa | 90.370.200 bytes · **86,18 MiB** |
| Activos | 80.012.633 bytes · **76,31 MiB** |
| Bundle Hermes | 10.288.620 bytes · **9,81 MiB** |
| Archivos | 1.062 |

Esto no equivale al tamaño de descarga de Play/App Store: las tiendas comprimen y dividen por dispositivo. La última medición física disponible, en `assets/ui/qa/android-tienda-2026-11-29/INFORME.md`, fue un APK arm64 de **125 MiB** y **215 MB** instalado, pero corresponde al commit anterior `f8bd07f3`; no se presenta como medición del commit actual. Falta medir el AAB/IPA firmado actual cuando Marcos autorice esas builds.

`verify:store` revisó la exportación limpia: **0 marcadores RepDB en 1.062 archivos**.

## Qué ocupa el paquete actual

Los activos de origen que efectivamente aparecen en la exportación se agrupan así:

| Grupo | Archivos | MiB |
|---|---:|---:|
| Fotos de alimentos | 342 | 40,83 |
| Base local de alimentos | 1 | 10,52 |
| Interfaz editorial | 311 | 5,96 |
| Atlas 3D | 1 | 5,60 |
| Suplementos | 180 | 3,50 |
| Capas del logo C | 5 | 3,36 |
| Resto (ejercicios propios, planes, iconos, logros, agua y zonas) | 190 | 1,95 |

Los mayores archivos individuales son `assets/data/generic-foods.db` (10,52 MiB), `assets/atlas/atlas.html` (5,60 MiB) y las cuatro capas PNG principales de `assets/brand-c/motion/` (3,31 MiB combinados). La foto individual más pesada es `food-photos/webp/do-casabe.webp` (0,38 MiB).

## Plan de reducción sin perder calidad

1. **Primero, deduplicar y cargar por demanda las fotos de alimentos.** Son el 53,5 % de los activos exportados. Medir hashes perceptuales y bytes idénticos, conservar un solo archivo cuando dos claves apunten a la misma foto y dividir catálogos regionales en descargas opcionales. No recomprimir todavía: ya son WebP y una recompresión masiva puede degradar comida y texto.
2. **Optimizar las capas PNG del logo de forma puramente sin pérdida.** Probar `oxipng`/`zopfli` sobre copias y aceptar solo bytes visualmente idénticos (comparación RGBA exacta) con SHA nuevo documentado. No redibujar ni cambiar dimensiones.
3. **Mantener intacto el atlas 3D.** Pesa 5,60 MiB, pero SW-1 prohíbe reescribirlo y su reducción exige una prueba funcional específica; no es candidato para una optimización automática.
4. **Revisar la base SQLite por índices/columnas no usados**, usando una copia y pruebas de consultas. No ejecutar `VACUUM` o cambios de esquema sobre datos de usuarios. El beneficio máximo teórico es 10,52 MiB antes de compresión de tienda.
5. **No perseguir los 1,01 GiB del árbol `assets/ui` del repositorio.** La gran mayoría son QA, rechazados y documentación y no entran en la exportación; borrarlos del repositorio no reduce la app instalada.

## Criterio para aceptar una optimización

- misma imagen a nivel RGBA o revisión visual aprobada por Marcos;
- tsc, eslint, Jest y `verify:store` en verde;
- comparación del AAB/IPA firmado antes/después, por arquitectura y dispositivo;
- arranque, navegación sin red y pantallas de foto/atlas comprobados en teléfono.

Este documento propone el orden; no modifica imágenes, el atlas, la base de datos ni el paquete de tienda.
