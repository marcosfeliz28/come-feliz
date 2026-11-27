# H4/B2 — variante de flexiones con rodillas apoyadas, MP4 05 (27 nov 2026)

Después del lote `GUIDE_VIDEOS`, se comprobó la opción más fácil de Flexiones que ofrece la guía: `EASIER_VIDEOS.pushup = flexiones-rodillas` en `src/lib/exerciseVideos.ts` de Claude `43ebd32`. La lectura de `guide.tsx` muestra `easier=false` al entrar y el control «Con rodillas apoyadas» para solicitar `05`; la opción estándar mantiene `GUIDE_VIDEOS.pushup = flexiones` y el MP4 `04`. Es cotejo de código, no interacción probada en la app.

| Archivo exacto | Blob Git · SHA-256 | Archivo local en Chrome |
| --- | --- | --- |
| `05-flexiones-rodillas-marcos.mp4` | `f9ca6c69079b25a997a118cace58a111c477924b` · `39d436b8d3dbace2ed430ecce22e7553c98bed5b4f0f654de572833be48885c0` | 712 826 bytes; 1280 × 720, 6,042 s, 145 cuadros contabilizados, 2 descartados, `ended` y sin `MediaError`. |
| `05-flexiones-rodillas-mujer.mp4` | `7ae701b612fa61ca1ee6bf6da8b3880c84755184` · `04205e836cc98002bc8de1a1f5a3351c7072c40af917646ce89d86dd1974f087` | 706 307 bytes; 1280 × 720, 6,042 s, 145 cuadros contabilizados, 0 descartados, `ended` y sin `MediaError`. |

Los blobs coinciden en `chatgpt/visual` y Claude. Se extrajeron temporalmente de Git y se abrieron inicio, mitad y final de cada clip. Revisión visual independiente: en ambos, rodillas y palmas apoyadas, espinillas/calzado elevados, codos extendidos al inicio/final y flexionados al bajar; cabeza, manos, rodillas y calzado dentro del encuadre. No se detectó deformidad clara en esos seis fotogramas. **REVISAR editorial:** en Marcos, la fase baja lleva un realce naranja intenso bajo hombro/pectoral, distinto del realismo sobrio aprobado. No se alteró el archivo.

La reproducción local confirma integridad básica de estos MP4; no acredita que el interruptor cambie el medio en teléfono, reproducción nativa, técnica clínica, aprobación de publicación ni lectura a 320/390. Los cuadros descartados pertenecen a esta ejecución de Chrome headless. Conservar `04` y `05` como movimientos distintos, sin sustituir uno por otro. Cero créditos; sin edición de videos, `src`, permisos ni rutas.
