# Punto 195 · Miniaturas de ejercicios: propuesta y cotización

**No se generó ni se gastó nada.** Plan basado en [auditoría UI §4.3](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/AUDITORIA-UI-CLICS-2026-12-08.md#L216), verificación estática de `exerciseThumb.ts`, `ownExercises.ts` y `ownExerciseStills.ts`. No equivale a aprobación visual ni modifica la app.

| Frente | Cantidad | Propuesta | Créditos |
|---|---:|---|---:|
| Filas sin foto en la lista | 7 | Revisar las 6 reutilizables; `squat` resuelve a `sentadilla-al-aire` y tiene par propio. Preservar exclusión de Superman en Dorsales; no generar Superman sin decisión editorial. | 0 |
| Videos retenidos | 3 | Usar provisionalmente sus fotos propias aprobadas si pasan revisión; no usar posters provenientes de video retenido. Si Claude prefiere fotograma, esperar a aceptación del video. | 0 |
| Violeta CGI | 3 | Revisar si los pares propios ya resuelven el estilo; solo si no, reemplazar una miniatura por ejercicio: sentadilla goblet, elevación lateral, puente de glúteos. | Hasta 2,25 estimados |
| SW15 oscuras | 26 | Comparar 3 originales y derivados de exposición (hack squat, front squat y step-ups) a 52 y 64 px, en tema claro y oscuro. Si pasan, tratar el resto igual sin tocar originales. Si una falla, cotizar solo las que fallen; no aprobarlas por brillo promedio. | 0 para exposición |

**Cotización Higgsfield sin cargo:** GPT Image 2.6, tres imágenes 1:1, **2,25 créditos exactos** para tres miniaturas (0,75 en promedio). Es una estimación de alcance, no una cotización final con la referencia específica de cada ejercicio; reconfirmar antes de enviar. No incluye seis fotos de inicio/fin ni el piloto de tríceps. Un intento por exacta pieza aprobada, sin reintentos ni cargos diferentes. Si las fotos existentes cumplen, reducir la cantidad y recotizar primero.

**Implementación y QA sugeridos para Claude:** conservar las fuentes aprobadas de prioridad alta; como alternativa buscar primero la foto propia del ID canónico. `exerciseThumb()` hoy prefiere `videoThumbs[own]` a `OWN_EXERCISE_STILLS[own][0]`; no usarlo sin ese control para un video retenido. Registrar ID, origen, fase y hashes; comprobar que el apoyo, equipo y gesto se entienden a ambos tamaños, que no hay recorte crítico, que la foto no confunde variantes y que la ganancia de exposición no lava el cuerpo. Fondo claro, gimnasio real, sin texto. Aprobar en ambas modalidades de tema antes de adoptar, sin incorporar pósters retenidos ni reencuadrar de forma destructiva.
