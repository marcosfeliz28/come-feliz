# H5 V6 · triple revisión sobre archivos finales

Manifiesto: `SHA256SUMS-H5-V6.txt`, SHA-256 `3b04b82d1a5be19d924e283f1c4ea328499f950dd0a7ced0d4abe583cc9bbc70`; 48/48 PNG a 2× con hashes individuales coincidentes. Los tres pases corresponden al render **posterior** a retirar la falsa línea de tendencia, añadir el CTA literal, hacer visible el candado y agregar capturas intermedias. No se hereda el PASS del primer render.

| Pase | Responsable y alcance | Dictamen |
| --- | --- | --- |
| A · autor técnico | Releyó dirección editorial y `AUDITORIA-CLAUDE-H5-V5.md`; cotejó `progress.tsx`, `progresoEditorial.tsx` e `es.ts`; abrió muestras 390/320, ambos temas, arriba/medio/abajo. `check-progreso-v6.py`: 16/16 estados de navegador con anchura, fuente, hero, barra, error, gating, desplazamiento y controles. | **PASS estático**. |
| B · editorial independiente | Agente `h8_editorial_audit`: abrió individualmente los 48 PNG finales y cotejó 48/48 hashes. Inspeccionó jerarquía, foto aprobada, Source Serif 4/IBM Plex Sans, cortes, candado, barra y botón Registrar. | **PASS editorial de archivos** para 4 grupos × 2 temas × 2 anchos × 3 posiciones. |
| C · producto independiente | Agente `h8_product_audit`: abrió individualmente 48/48 PNG, cotejó hashes y fuente contra app/i18n. Verificó estándar sin herramientas, Avanzado con herramientas y Comparar bloqueado, error literal, CTA de peso, barra verde y desplazamiento. | **PASS de referencia funcional estática** para los cuatro grupos. |

La observación crítica de ambos agentes era que un error inicial de semana no permite afirmar vacíos. La ficha final define la variante como fallo de `loadRange` con `week7` leído y vacío, y `goals` disponibles; ese caso sí puede mostrar error y datos semanales a la vez. Una línea zigzag podía fingir tendencia de peso; se eliminó. El rótulo de unidad `kg` pertenece al fixture y debe adaptarse al usuario.

**Pendiente:** revisión de Marcos, integración de Claude, app, dispositivo iOS/Android, texto ampliado, lector de pantalla, acción real de Reintentar y navegación. Esta revisión no aprueba Recordatorios V5 ni cierra H4 nativo. Coste externo confirmado: **0**.
