# Tres pases · H5 V5 Progreso, Fotos y Recordatorios

**Bytes finales:** [manifiesto](SHA256SUMS-H5-V5.txt) SHA-256 `cb5a4480155067369e2059219e5318fa4fe95fdfd54f6e37835aac8654b1e543`; 50 capturas PNG, 50/50 hashes correctos. Cada estado tiene claro/oscuro, 390 superior/inferior y 320 superior/medio/inferior. Cualquier modificación de PNG invalida estos dictámenes para ese archivo.

| Pase | Responsable | Alcance y evidencia | Resultado |
| --- | --- | --- | --- |
| A · autor técnico | ChatGPT, 27 nov 2026 | Renderizó y verificó dimensiones 780×1688 y 640×1400 y los 50 SHA. Abrió diez vistas principales y controles a 320 de Avanzado, Fotos y Recordatorios; cotejó copy y valores con `src/app/(tabs)/progress.tsx`, `progress-photos.tsx`, `reminders.tsx`, `src/store/app.ts` y `src/i18n/es.ts` de Claude `3c0e583`. Corrigió un icono sin glifo, navegación, acceso a Recordatorios, Metas, switches, horarios y días. | **PASS técnico/visual de la muestra abierta**. Los 50 bytes tienen control técnico; no se declara que el autor amplió individualmente las 50 capturas. |
| B · editorial independiente | `/root/h8_editorial_audit`, 27 nov 2026 | Reabrió los 50 PNG finales y verificó los 50 SHA contra `cb5a4480…`. Controló tipografía, iconos, barra, detalles, composición y 320/390, ambos temas. El informe inicial `4b37ac5e…` encontró iconos genéricos; se descartó. El revisor pausó al detectar una reexportación y solo dictaminó tras estabilizar `cb5a4480…`. | **PASS estático** para los cinco grupos. Sin validación de interacción, notificaciones, almacenamiento o teléfono. |
| C · producto independiente | `/root/h8_product_audit`, 27 nov 2026 | Abrió 50 PNG y cotejó rutas, modo Avanzado, estado web, valores por defecto y scroll 320/390. El informe `40b61559…` detectó que «Suenan todos los días» contradecía switches apagados; se corrigió y reabrió los diez Recordatorios finales. Verificó nuevamente 50/50 SHA `cb5a4480…`. | **PASS estático**. Sin ejecución de app, permiso nativo ni teléfono. |

## Resultado por pieza principal

| IDs | 390 claro/oscuro | 320 y desplazamiento | Reserva funcional |
| --- | --- | --- | --- |
| H5-V5-01/02 · Progreso Avanzado | PASS B/C | PASS B/C; Medidas y Fotos visibles al desplazar | La muestra no reproduce todas las secciones inferiores del Progreso real. |
| H5-V5-03/04 · Progreso estándar | PASS B/C | PASS B/C; no muestra Medidas/Fotos | Mantener condición `useAdvanced()` al implementar. |
| H5-V5-05/06 · Fotos nativo | PASS B/C | PASS B/C; cámara/galería activas | Probar permisos y copias en iPhone/Android. |
| H5-V5-07/08 · Fotos web | PASS B/C | PASS B/C; sin falsas fotos ni CTAs nativos | Web no guarda ni lee fotos locales del teléfono. |
| H5-V5-09/10 · Recordatorios | PASS B/C | PASS B/C; siete días 4+3 y controles ≥48 px | Probar `NotificationAccess`, notificaciones, edición, estado bloqueado y movimiento reducido. |

**Separación de estados:** este QA acredita archivos y capturas de Chrome local. No es aprobación de Marcos, integración de Claude, prueba en app, prueba de teléfono, comprobación de respaldo o accesibilidad nativa. Los botones y filas del HTML son prototipos inertes. No se generó ni se alteró foto, video, atlas o dato personal; coste externo confirmado: **0**.
