# Guion reproducible de rendimiento — versión de prueba

Fecha del guion: 2026-12-05  
Referencia solicitada: `ecbc5c3d` (1,991 pruebas documentadas; no volver a ejecutar la suite completa)

## Alcance y reglas

Este guion mide exclusivamente la ruta visible de entrenamiento y su resumen de siete días en una versión de prueba de Come Feliz. No publica la app, no usa cuentas ni datos reales y no activa servicios de producción.

- Usar un dispositivo físico con una compilación de prueba y un perfil local desechable.
- Empezar cada corrida desde el mismo estado y volver siempre a la misma rutina.
- No importar historial, no restaurar respaldos y no sincronizar con un coach.
- Durante la serie principal no registrar ejercicios ni series fuera de la rutina elegida.
- Medir únicamente mientras la app está en primer plano y la pantalla relevante es visible. Pausar la medición al abrir el selector de apps, bloquear la pantalla, aceptar un permiso del sistema o abandonar la ruta.
- “Chequeo siete días” significa abrir Progreso y comprobar la tarjeta visible de Movimiento: `Series (7 días)` y `Días con actividad`.
- No convertir observaciones de emulador, web o herramientas de desarrollo en tiempos de dispositivo.

## Preparación controlada

1. Anotar antes de medir: commit o identificador exacto de la compilación, perfil de build, modelo de dispositivo, versión del sistema, estado térmico aproximado y modo de ahorro de batería.
2. Usar una instalación limpia o borrar solo los datos de la versión de prueba. Confirmar que no contiene comidas, pesos, entrenamientos, respaldos ni sesión real.
3. Desactivar la sincronización y trabajar sin cuenta real. Si la app exige una cuenta, usar únicamente una cuenta sandbox autorizada.
4. Crear una rutina de prueba llamada `PERF-RUTINA-A` con dos ejercicios inequívocos y tres series por ejercicio. Mantener exactamente esta definición en todas las corridas.
5. Preparar siete fechas consecutivas dentro del mecanismo de prueba disponible. No cambiar manualmente el reloj del teléfono si eso altera certificados, servicios o datos ajenos; si no existe reloj controlable de prueba, ejecutar el chequeo con siete días reales y dejarlo anotado.
6. Cerrar otras apps, dejar el dispositivo reposar hasta un estado térmico estable y fijar las mismas condiciones de red para todas las corridas.

## Serie principal: volver a la misma rutina

Ejecutar cinco corridas válidas. La primera es calentamiento y no entra en el resumen; las cuatro restantes son mediciones.

1. Forzar cierre de la versión de prueba y esperar a que el dispositivo vuelva al estado térmico acordado.
2. Iniciar la captura de rendimiento del sistema para la app de prueba. No iniciar una suite Jest ni una prueba general del repositorio.
3. Abrir Come Feliz.
4. Cuando `Hoy` sea visible y estable, iniciar el tramo `A: inicio visible`.
5. Entrar en `Entrenar`, abrir `PERF-RUTINA-A` y marcar sus seis series sin añadir ni visitar otra rutina.
6. Terminar la rutina, volver a `Hoy` por la ruta normal y detener el tramo `B: rutina completa` cuando `Hoy` sea visible y estable otra vez.
7. Volver a abrir `PERF-RUTINA-A`. Detener el tramo `C: regreso a la misma rutina` cuando estén visibles sus ejercicios y el estado esperado.
8. Abrir `Progreso`. Detener el tramo `D: Chequeo siete días` cuando sean visibles los valores de `Series (7 días)` y `Días con actividad`.
9. Detener la captura y guardar el artefacto con el nombre `perf-<build>-<dispositivo>-r<01..05>`.

Una corrida es inválida si hubo una pantalla de permisos, actualización, llamada/notificación que tapó la app, bloqueo de pantalla, cambio de red, serie fuera de la rutina, error visible o intervención fuera de la ruta. Se repite y se conserva el registro de invalidez; no se reemplaza silenciosamente.

## Chequeo de siete días

Repetir la misma rutina en cada uno de los siete días controlados. Al final:

- Esperado: 42 series y 7 días con actividad si cada día tuvo 6 series.
- Confirmar que el rango sea inclusivo y termine en el día local visible de la app.
- Confirmar que entrar y salir de Progreso no cambia los totales.
- Confirmar que volver a la misma rutina no duplica series por sí solo.

No usar este total como prueba de aislamiento por rutina: el cotejo del código actual muestra que la tarjeta suma todas las series de cada día.

## Prueba negativa de mezcla (corrida aparte)

Esta prueba no pertenece a la serie principal y nunca se combina con sus tiempos.

1. Partir de otro perfil de prueba limpio.
2. Registrar las 6 series de `PERF-RUTINA-A`.
3. Registrar una única serie libre de un ejercicio que no forme parte de la rutina.
4. Abrir el chequeo de siete días.
5. Si muestra 7 series, registrar: `mezcla confirmada en resumen global`; si muestra 6, registrar el filtro observado y adjuntar evidencia.

La serie ajena sirve solo para comprobar la semántica del contador. No se usa para calcular tiempos ni se introduce en el conjunto principal.

## Campos que se registran

Por corrida guardar:

- identificador de build y dispositivo;
- válida/inválida y motivo;
- estado térmico inicial/final;
- duración de A→B, B→C y C→D según el instrumento del dispositivo;
- frames lentos/congelados y memoria máxima, solo si el instrumento los ofrece directamente;
- valores visibles de Series (7 días) y Días con actividad;
- nombre de los artefactos de captura.

Reportar mediana y rango de las cuatro corridas medidas, sin mezclar dispositivos, builds ni condiciones. No inventar umbrales ni tiempos faltantes. Si no se dispone de dispositivo físico o captura del sistema, dejar las columnas de tiempo como `NO MEDIDO EN DISPOSITIVO`.

## Cotejo con el código disponible

Comprobado en el árbol disponible:

- `src/app/(tabs)/progress.tsx` construye siete fechas, consulta `listWorkoutSetsForDate` para cada una y reduce `d.length`; por tanto la tarjeta cuenta todas las series de esos días.
- `src/db/schema.ts` y `src/db/repo.ts` guardan ejercicio, fecha, número de serie y `source` (`free`, `guide` o `plan`), pero no un identificador de rutina.
- Los textos visibles que se deben esperar son `Series (7 días)` y `Días con actividad` en `src/i18n/es.ts`.

Pendiente de medir:

- tiempos, frames y memoria en dispositivo físico;
- comportamiento exacto de la compilación identificada por `ecbc5c3d`, porque ese objeto Git no está presente en los repositorios locales inspeccionados;
- confirmar en la versión de prueba si las rutas de rutina que faltan en este recorte del árbol están incluidas en la compilación.

## Criterio de cierre

El ensayo queda reproducible cuando existen cuatro corridas válidas de la misma build y dispositivo, los artefactos están identificados, el total de siete días coincide con los datos controlados y la prueba negativa de mezcla está separada. Sin medición física, el entregable es el guion y el cotejo estático, no un resultado temporal.
