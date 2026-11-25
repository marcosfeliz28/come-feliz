# H4 · Prueba técnica independiente «bicho muerto»

Fecha: 2026-11-25  
Estado: prueba de movimiento; **no es arte final ni sustituto del atlas**.

## Elección

Se usó `bicho-muerto`, ID presente entre los ejercicios sin video del mapa de Claude. No coincide con el piloto `puente-con-mancuerna` ni duplica un clip establecido. No se rehízo la tabla de Claude.

## Entrega editable

- Proyecto privado 3D Jutsu: `71d44c05-201c-422c-9003-12fff9540ed0`
- Revisión: `1`
- Vista privada: https://higgsfield.ai/3d-jutsu/71d44c05-201c-422c-9003-12fff9540ed0
- Blender editable: 1,448,146 B, etag `96905eace6b2cb6b9f7d01b259e31128`
- GLB portable: 358,140 B, etag `dc0babdcd452dd358c88d70cadf1341e`
- 48 fotogramas, 24 fps, 2 s; cámara fija `CAM_main`
- controles editables: `CTRL_R_shoulder`, `CTRL_L_hip`, `CTRL_L_knee`
- cámara y luces `LGT_key`, `LGT_fill`, `LGT_rim` marcadas como bloqueadas para el piloto
- maniquí articulado procedural con short bosque, solo para validar el movimiento

## Movimiento y QA

Secuencia: inicio en tabletop; extensión de brazo derecho y pierna izquierda; retorno al inicio. Fotogramas auditados: 1, 12, 24, 36 y 48.

Pruebas estructurales ejecutadas en Blender:

- 52 objetos en escena;
- los tres controles tienen datos de animación;
- matrices mundiales de los controles en fotogramas 1 y 48: iguales;
- cámara y tres luces: constantes;
- tres renders 640×480 creados para 1/24/48:
  - inicio: `9fc647af7db2cbb6ab54d759051c8d6e`
  - máximo: `2bb84895592086475722d65194ac7cbe`
  - final: `ac23088cd958174d56420bc2cafa0654`
- los PNG inicial y final tienen el mismo tamaño y lectura estructural; el control de matrices confirma cierre.

El cliente devolvió los archivos y metadatos, pero no expuso los PNG como contenido visual inspeccionable dentro de esta sesión. Por eso el encuadre/material no se marca como aprobado visualmente: debe revisarse en la vista privada o Blender. Tampoco se probó en la app ni en teléfono.

## Coste y límites

Coste: **0 créditos**. Se usó únicamente construcción y render Blender gratuitos. No se generó MP4 ni video IA; el `.blend` y el GLB conservan la animación. No se publicó ni se tocó código.
