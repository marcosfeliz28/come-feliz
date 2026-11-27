# Inventario de imágenes para Claude · 27 nov 2026

Se cotejó `chatgpt/visual` con `origin/claude/expo-calorie-counter-app-8ltevm` hasta `79446db` y la sala. **No hay que reenviar ni regenerar los originales ya aprobados**: los 11 originales editoriales iniciales y las doce piezas de cuatro zonas de brazos están en Git, y Claude reporta su conexión. Esta tabla distingue archivo disponible, integración reportada y prueba que falta.

| Área | Activo original | Estado al cierre |
| --- | --- | --- |
| Hoy: caminata y plato | `aprobados/06-caminata.png`, `07-plato-dominicano.png` | Claude usa WebP derivados; la auditoría `AUDITORIA-HOY-Y-RELEVO-CLAUDE.md` comprobó la misma fuente. La maqueta compuesta 01 tiene otra caminata/otro encuadre; conservar los sueltos aprobados. |
| Hoy: agua | `assets/ui/estilo/arte-editorial-h03-agua-final.webp` | Archivo conectado por Claude en `assets/water/vaso-agua.webp`, bytes cotejados en la auditoría. Cifra, escala y botón siguen en código. |
| Progreso y Coach | `aprobados/23-progreso-hero-rd.png`, `24-coach-hero-consulta.png` | Claude reportó las versiones V2 conectadas; originales 08/09 no requieren otro envío. |
| Pectorales | `aprobados/18-flexion-hero.png`, `19-pectoral-frontal.png`, `20-pectoral-tres-cuartos.png` | Claude reportó conexión previa. Ajuste de medallón propuesto en `QA-MEDALLONES-320-390-2026-11-27.md`; falta captura integrada de esta zona en el lote del 27. |
| Glúteos, Isquiotibiales, Pantorrillas, Dorsales y Abdomen | 15 piezas aprobadas, índice `lote-40/CRUCE-CLAUDE-CINCO-ZONAS.md` | Claude reportó conexión en `f82c28d`. La QA móvil encontró cercanía de medallón en Isquiotibiales y propuso medida nueva; no hace falta otra foto. |
| Deltoides, Bíceps, Tríceps y Antebrazos | `lote-40/candidatas/01–03`, `05–07`, `09–11`, `13–15` | Doce originales ya en ambas ramas; Claude reportó conexión en `241ce8a` y tres ejercicios de Antebrazos por ambas rutas. La QA encontró cercanía de medallón en Bíceps; no hace falta otra foto. |
| Oblicuos, Lumbares y Cuádriceps | Tres tríos de foto/medallón/tarjeta y vistas claras/oscuras en `lote-40/` y `tipo-nav-v2/` | Archivos **disponibles, pero no marcados aquí como aprobados para instalar**. Oblicuos usa `oblicuos-hero-corto.png`; Lumbares sigue sin ejercicio específico verificado. Del Cuádriceps aún no se recuperó el PNG compuesto exacto que Marcos vio; las piezas derivadas/candidatas no deben hacerse pasar por él. |
| Alimentos rechazados | mantequilla, mayonesa, queso amarillo | Claude reportó 150/153. No encontré originales alternativos válidos; la ficha sin foto de mantequilla es solo candidata. No volver a instalar los tres WebP descartados. |
| Coach personal | foto propia futura de Marcos | No hay foto aprobada de identidad del coach que transferir. No sustituir por actor genérico como si fuera Marcos. |

Las capturas web 320/390 que Claude aportó no equivalen a teléfono. Faltan teléfono, texto ampliado y lector de pantalla para cierre visual. Los prototipos de estados de Hoy, Registrar, fichas y Bienvenida en esta carpeta son **candidatos de diseño**, no medios pendientes de copia ni cambios de lógica ya autorizados para integrar. El catálogo de videos existente se reutiliza; no se generó ninguno.

## Corte posterior del 27 nov

La fila histórica de Oblicuos, Lumbares y Cuádriceps queda supersedida por la aprobación visual específica registrada en [el manifiesto de seis vistas](aprobados/APROBACION-OBLICUOS-LUMBARES-CUADRICEPS-27.md). Los originales sueltos y sus SHA ya están en Git; Claude puede integrarlos sin que Marcos suba archivos. En la última rama de Claude comprobada (`9aec344`), `DETAIL_ZONES` aún tenía 10 de 13 zonas: la aprobación no es una conexión ni una prueba en teléfono. El PNG compuesto histórico exacto de Cuádriceps no se recuperó; la composición nueva aprobada es su referencia vigente. Los flujos HD de Pectorales y los botones de profundidad son candidatos distintos y no se entregan como aprobados por este corte.
