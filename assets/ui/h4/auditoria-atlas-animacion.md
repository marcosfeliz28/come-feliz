# H4 · Auditoría de animación del atlas existente

Fecha: 2026-11-25

## Resultado

`assets/atlas/atlas.html` no contiene un modelo editable o animable. El archivo es un visor WebGL con geometría estática comprimida: posiciones, normales e índices se cargan en buffers y se dibujan con `gl.drawElements`.

Comprobaciones realizadas sobre el blob `1238600581d72ae03afb1441706c1e4cececb6f1` (5,875,576 bytes):

- no aparecen `SkinnedMesh`, `THREE.Bone`, `Skeleton`, `AnimationMixer`, `skinIndex`, `skinWeight`, morph targets ni un cargador GLTF;
- el manifiesto conserva `sourceGLBsha256=78d324c2648659daa30e6f9eb345d4cdecdd78ed5fa9274651589fa5f397735d`, pero no el GLB fuente;
- el cuerpo y el short son mallas estáticas; no hay armature, pesos, controles ni clips.

## Decisión

No se reemplaza el atlas ni se presenta otra figura como arte final. Para animar el mismo personaje hace falta el archivo fuente editable: preferiblemente `.blend`, o un GLB con armature, skin weights, pose neutra y derechos de reutilización. El hash por sí solo no permite reconstruir el rig.

Mientras llega esa fuente, la prueba `bicho-muerto` se mantiene separada como blockout técnico independiente. No cambia el atlas, no toca lógica y no afirma integración.
