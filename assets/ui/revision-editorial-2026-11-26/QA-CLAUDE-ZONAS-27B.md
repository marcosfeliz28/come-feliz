# QA visual de 12 capturas integradas · Bíceps, Isquiotibiales y Pectorales

Fuente: commit de Claude `96a0e21`, `assets/ui/qa/zonas-2026-11-27b/` de su rama. Abrí las doce capturas web ES en 320 × 700 y 390 × 844, claro y oscuro. Un auditor independiente las revisó una por una con `assets/AGENTS.md` y `assets/ui/COME-FELIZ-IMAGE-AUDIT.md`. No copié las capturas al lote visual ni cambié `src`.

| Zona | 320 claro | 320 oscuro | 390 claro | 390 oscuro |
| --- | --- | --- | --- | --- |
| Bíceps | PASS medallón: rojo legible; cara y mancuerna libres | REVISAR halo de tarjeta; medallón PASS | PASS medallón: músculo y pesas separados | REVISAR halo de tarjeta; medallón PASS |
| Isquiotibiales | PASS medallón: rojo reconocible; nariz y pesas libres | REVISAR halo de tarjeta; medallón PASS | PASS medallón: nariz, manos y pesas libres | REVISAR halo de tarjeta; medallón PASS |
| Pectorales | PASS medallón: pecho legible; pierna y manos libres | REVISAR halo de tarjeta; medallón PASS | PASS medallón: atleta sin solape | REVISAR halo de tarjeta; medallón PASS |

## Hallazgos de interfaz

1. **Medallones:** el segundo recorte de Bíceps conserva el músculo rojo visible a Ø 78/96 y deja espacio respecto de la mancuerna. Isquiotibiales y Pectorales también separan el medallón del atleta. El ajuste de geometría puede mantenerse sujeto a la prueba en dispositivo.
2. **Tarjetas oscuras:** las seis capturas muestran un rectángulo/halo crema alrededor de la segunda ilustración anatómica. Es material visual, no un fallo del medallón. En `src/components/zoneDetailEditorial.tsx` la tarjeta usa `CoverPhoto` para `cardArt` y degrada solo los bordes izquierdo e inferior (línea 248 y siguientes en la rama cotejada); el fondo claro del PNG permanece visible arriba y a la derecha. Recomiendo probar una versión con ilustración transparente o un recorte/máscara que funda los cuatro bordes con `c.edCard`, sin borrar el músculo. Comparar antes/después a 320/390 en oscuro y conservar la foto aprobada intacta.
3. **Contexto de la ruta:** las doce capturas muestran «Elige una zona» encima de una zona ya seleccionada. `ZoneDetailScreen` usa `t('workout.pickZone')` en `zoneDetailEditorial.tsx:219`. Recomiendo texto de detalle como «Explora los ejercicios de esta zona» y verificar que el encabezado «Atrás / COME FELIZ» corresponda a la navegación final; la captura por sí sola no prueba si es ruta temporal.

Claude reportó tsc, ESLint y 1066 pruebas Jest en verde; son **pruebas reportadas por Claude**, no ejecutadas aquí. Pendiente: web EN, teléfono iOS/Android, texto ampliado, lector de pantalla, desplazamiento al final de la lista y Atrás nativo. Las capturas web no demuestran esos recorridos. Coste de esta revisión: 0 créditos; sin nueva generación.
