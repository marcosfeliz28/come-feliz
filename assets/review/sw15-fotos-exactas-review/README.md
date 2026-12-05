# Come Feliz · SW15 fotos exactas · paquete de revisión

Estado: `CANDIDATE_REVIEW_ONLY`.

Este paquete deriva ocho fases de cuatro composiciones WebP cuyo ID y variante se
cotejaron contra el catálogo de la base privada exacta
`f0a23a6522370f687e7657c37e965c15e76e2be9`.

La rama conserva manifiesto, preview y scripts reproducibles; no duplica los
binarios de imagen. Los ocho WebP y la hoja de contacto están en el ZIP privado
`Come-Feliz-SW15-Fotos-Exactas-Review-2026-12-05.zip`; su SHA-256 se registra
fuera del propio ZIP para evitar una referencia circular.

No reemplaza arte aprobado, no modifica `OwnExerciseMedia`,
`ownExerciseStills`, el registro de VIDEO ni el mapa muscular. Tampoco acredita
integración o prueba de la app. La revisión realizada aquí fue de archivo y de
preview local a 320 px; faltan los pases editorial y de producto independientes,
la aprobación de Marcos y cualquier prueba en app/teléfono.

## Contenido incluido

- 4 pares completos, 8 WebP de `1016x1360` en el ZIP privado o reproducibles con el script.
- `preview.html`: vista local reproducible, sin red.
- `manifest.json`: procedencia, hashes y alcance por archivo.
- `audit.csv`: separación de QA técnico, editorial, producto e integración.
- `proof/contacto-320.png`: hoja de contacto usada para comprobar legibilidad.
- `scripts/rebuild.sh`: reproduce los recortes desde los bytes exactos de origen.
- `scripts/verify.sh` y `SHA256SUMS`: verifican integridad y exclusiones.

## Transformación

Cada fuente es una composición `2048x1360` con dos fases y una franja divisoria
central. Se conservan los paneles exteriores:

- inicio: `1016x1360+0+0`
- final: `1016x1360+1032+0`

Los 16 píxeles centrales se excluyen para retirar el divisor. La salida se
codifica como WebP lossless mediante ImageMagick; no hay generación, retoque,
reescalado ni interpolación.

## Reproducir y verificar

```bash
./scripts/rebuild.sh /ruta/a/R2 /ruta/a/Smith-y-Movilidad
./scripts/verify.sh
python3 -m http.server 8080
```

Abrir `http://127.0.0.1:8080/preview.html`.

## Límite de ruta

La base indicada no contiene una ruta o componente llamado
`Sw15ExerciseMedia`. El punto real encontrado es
`src/components/OwnExerciseMedia.tsx`. Para no inventar paridad, este paquete
permanece separado y no enlazado a la aplicación.

## Exclusiones expresas

- `remo-en-maquina-con-apoyo`: RETENER; continuidad del selector/pila no cerrada.
- `levantarse-del-piso-sin-salto`: RETENER; fase aislada y mecánica pendiente.
- `zancada-hacia-atras`: RETENER; fase aislada y mecánica pendiente.
- `peso-muerto-rumano-en-smith`: RETENER; fase baja aislada, no es par.
- `plancha-lateral-corta` y `toques-de-talon`: fases aisladas; no son fichas completas.
- Vídeos, atlas y mapa: fuera de alcance e intactos.

