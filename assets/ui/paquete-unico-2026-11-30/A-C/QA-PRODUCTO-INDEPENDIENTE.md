# QA producto final — alcance candidato A

Fecha: 2026-11-30  
Alcance deliberado: A1–A3 dark creados con alpha matte U2Net y RGB aprobado intacto; A4 únicamente light. Nivel de prueba: archivo sobre fondos previstos; no app ni teléfono.

## Dictamen

| Pieza candidata | Objeto/materia | Alfa y halo | Lectura 48/56 | Resultado |
| --- | --- | --- | --- | --- |
| A1 Tu mes — dark | Calendario, anillas y soporte completos | Silueta única; sin caja, halo crema ni isla de sombra | **PASS** | **PASS archivo** |
| A2 Semáforo — dark | Carcasa, tres luces y base completas | Silueta única; sin caja ni sombra clara separada | **PASS** | **PASS archivo** |
| A3 Diagnóstico — dark | Cuerpo, pantalla, check y botón completos | Silueta única; base limpia, sin franja clara | **PASS** | **PASS archivo** |
| A4 Fósforo — light | Cabeza y palo completos | Transparencia limpia; sombra de estudio natural sobre crema | **PASS** | **PASS archivo** |

**Resultado: PASS a nivel de archivo para el alcance candidato indicado.** A1–A3 dark conservan el objeto completo y se leen a 48/56 sobre `#10201B`. A4 light se lee sobre crema.

**A4 dark: NO ENTREGADO y excluido deliberadamente.** No forma parte del paquete candidato ni recibe PASS. No debe integrarse, copiarse o inferirse a partir de archivos históricos.

## SHA-256 actuales

Cada fila enumera `1024 PNG / 56 WebP / 48 WebP`.

| Pieza | SHA-256 |
| --- | --- |
| A1 Tu mes — dark | `34db87af5087466521082b1b74e4d7d1b939c45a02c4f7d3219e2bcab5fceb23` / `ae38f01ffc156597d660e8675854ff581733aa6fa0d761f60381b351d0c9f718` / `1262c2a664008b85dfe6a9dd257124f5ccdf6179322969c60295314b41e748c0` |
| A2 Semáforo - dark | `a40251c49841c772077b7a689003211d45541c1b69c778dc3a31eb05d86af528` / `c5433adecc8748a3c3df7f84a7e7728b14b7f7c0ab71e7e8e89d5abfcfc53628` / `725e2219e4d2ed93294fb2a1add4e95f71f02855efb663d585d8e9ac9aad17ad` |
| A3 Diagnóstico — dark | `a5016e59ddd18876ba951434d0272ad84c8596bc993d462d279341761dad8869` / `8748ca8213d786ab6b4a5dd9b3de9395578c15569784fd4acf0113ca21db7267` / `1089648f81da97cff622550eb1324973362576dbb64986c572282f626f4d8855` |
| A4 Fósforo — light | `4e8a888116922555437e0213ecd83a14db013e3d0f9406cca6556dea1a90f222` / `bbdd9cd0b01645098e56f15551498384d4951e50c10f97c485aab6345c3495b0` / `130112943fa1c4635563b99dda08c4ed20e8f069c174280e2f54e67b9c2e6a12` |

## Comprobaciones técnicas

- Los 12 archivos candidatos contienen alfa real `(0–255)` y cuatro esquinas alfa `0`.
- Márgenes visuales a alfa ≥128 en 48 px:
  - A1 dark: `4/9/7/9 px`.
  - A2 dark: `11/3/15/3 px`.
  - A3 dark: `3/5/4/6 px`.
  - A4 light: `3/11/3/11 px`.
- A1–A3 dark conservan RGB **pixel-identical** a sus másteres light; únicamente cambia el alfa.
- En cada máster dark A1–A3, el contenido con alfa >8 forma una sola componente conectada. No quedan islas separadas de piso/sombra.
- No se observa pérdida de materia verde, halo crema o rectángulo de fondo.
- Revisión focal A2 actual: la limpieza exterior `x<250, y>820` retiró el residuo claro sin cortar la base, la carcasa ni ninguna luz; PASS a 48/56/112/1024.
- Los WebP usan calidad 90; no se observa pérdida que impida reconocer los motivos a 48/56.

## Procedencia

- `adapt-dark-shadows.py`: SHA-256 `efb524664d5abb89bc50729f608df7b2e9baf3671fcd9e60226699c5c807d5b3`.
- El script usa U2Net local solo para estimar el alfa y conserva el RGB del máster aprobado.
- La mayor componente conectada conserva el objeto y elimina islas de piso/sombra.
- A4 no se procesa en el flujo dark y queda expresamente fuera de la entrega.

## Límites

- PASS de archivo no equivale a aprobación de Marcos, integración, publicación o prueba nativa.
- Claude debe probar A1–A3 dark en el contenedor real a 48/56 sobre `#10201B` y A4 light sobre la superficie crema final.
- Cualquier A4 dark existente en historial o disco no pertenece a este alcance candidato.
