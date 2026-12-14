# Tarea 5 · auditoría de 374 filas de ortografía ES

Origen: `docs/nemotron/B6-ORTOGRAFIA.csv` rama `nemotron/trabajo-1`, blob `ba378d0e52811770df7556942e04d99ad204ae4d`. Revisé 374 filas y 28 contextos distintos; no se deduplicó la entrega. **0 errores reales, 374 falsos positivos, 0 dudas ortográficas** en este insumo. 372 filas proponen el mismo término; las 2 de «version» repiten un falso positivo: el rótulo original ya dice «Versión de los datos» en la línea 648 (blob `e71214cf`). La columna de texto correcto conserva el contexto de origen, incluso cuando multiplicaron una fila. No se editó código.

## Sugerencias de tono (no son faltas ortográficas)

| Línea de entrada | Texto sugerido |
|---:|---|
| 72 | Esta estimación usa la calculadora de la app. No crea una cuenta ni cambia tu perfil, tus metas o tu diario. |
| 294 | Tú decides cómo usar la app. |
| 551 | ¡Ya llevas una semana registrando tus comidas! |
| 876 | Reportar un problema con el resultado |
| 908 | Todavía estamos analizando tu foto. Espera unos segundos y toca Reintentar. |
| 1394 | Si una idea no se ajusta a tus preferencias o alergias, elige otra comida antes de registrarla. |

La línea 1394 cambia el foco a elegir una comida que encaje; seguridad y alcance de ese mensaje deben revisarse junto a sus filtros reales. No se reescribieron avisos sensibles ni se asumió aprobación de nuevas cadenas.
