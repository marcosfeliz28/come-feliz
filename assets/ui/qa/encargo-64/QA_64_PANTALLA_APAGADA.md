# Encargo 64, memoria con pantalla apagada. OUKITEL C57 S, app QA

Fecha: 2026-12-11, 00:30–00:53. App: com.marcosfeliz.comefeliz.qa. Sin reinicio del teléfono, sin `pm clear`, sin instalar nada. Lista de rutas de `memroute.py` sin `inicio` (BACK desde Inicio cierra la app).

## Veredicto: PARCIAL

- **Confirmado:** con la pantalla apagada, las pantallas abiertas por enlace no se desmontan. Las Views suben de 110 a 1951 en 2 min y a 3969–4403 en 8–10 min. Con la pantalla encendida, en la misma prueba, las Views llegan a 865 a los 4 min y bajan a 115–410.
- **No confirmado del todo:** la memoria (PSS) sube mucho en 10 min (156 → 388 MB), pero no de forma continua. La última muestra de A fue 357 MB, bajando desde 388 MB, y el PSS de B se estabiliza en 260–277 MB desde el minuto 6. Solo tenemos 10 min por fase, así que no sabemos si la subida sigue.
- **Despertar:** volver la pantalla y esperar 60 s no libera las pantallas acumuladas (Views 4237). Tras 5 BACK, las Views son 4427, más que al despertar. Ni la espera ni los BACK las liberan.

## Tabla de muestras (PSS, Java, Native y Private Other en MB; Graphics = 0 en este teléfono)

| Fase | Momento | t (s) | Enlaces | Pantalla | PID | PSS | Java | Native | Private Other | Views | ViewRootImpl | Activities |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A (apagada) | base | 1 | 0 | Awake | 12543 | 156.5 | 16.6 | 34.5 | 20.4 | 110 | 1 | 1 |
| A | min 2 | 125 | 31 | Asleep | 12543 | 269.7 | 40.0 | 70.1 | 65.4 | 1951 | 1 | 1 |
| A | min 4 | 242 | 61 | Asleep | 12543 | 312.0 | 43.4 | 77.3 | 79.5 | 3109 | 1 | 1 |
| A | min 6 | 363 | 92 | Asleep | 12543 | 346.3 | 41.7 | 87.0 | 98.6 | 3886 | 1 | 1 |
| A | min 8 | 484 | 123 | Asleep | 12543 | 378.3 | 47.5 | 93.4 | 109.7 | 4403 | 1 | 1 |
| A | min 10 | 605 | 154 | Asleep | 12543 | 388.6 | 52.6 | 101.8 | 105.9 | 3969 | 1 | 1 |
| A | fin | 607 | 154 | Asleep | 12543 | 357.5 | 33.7 | 90.0 | 105.5 | 3964 | 1 | 1 |
| Despertar | 60 s | 2 | 0 | Awake | 12543 | 385.5 | 50.2 | 81.3 | 113.7 | 4237 | 1 | 1 |
| Despertar | BACK 1 | 1 | 0 | Awake | 12543 | 368.8 | 33.8 | 79.3 | 113.7 | 4257 | 1 | 1 |
| Despertar | BACK 2 | 2 | 0 | Awake | 12543 | 369.3 | 34.5 | 78.4 | 114.3 | 4257 | 1 | 1 |
| Despertar | BACK 3 | 2 | 0 | Awake | 12543 | 386.0 | 50.8 | 79.5 | 113.6 | 4379 | 1 | 1 |
| Despertar | BACK 4 | 2 | 0 | Awake | 12543 | 387.4 | 51.2 | 80.8 | 113.6 | 4379 | 1 | 1 |
| Despertar | BACK 5 | 2 | 0 | Awake | 12543 | 372.8 | 35.7 | 81.5 | 113.7 | 4427 | 1 | 1 |
| B (encendida) | base | 1 | 0 | Awake | 15799 | 155.8 | 15.8 | 34.6 | 20.2 | 110 | 1 | 1 |
| B | min 2 | 124 | 34 | Awake | 15799 | 233.4 | 22.1 | 77.6 | 42.4 | 159 | 1 | 1 |
| B | min 4 | 243 | 67 | Awake | 15799 | 264.8 | 28.2 | 99.6 | 44.1 | 865 | 1 | 1 |
| B | min 6 | 362 | 100 | Awake | 15799 | 274.7 | 27.1 | 106.8 | 47.9 | 253 | 1 | 1 |
| B | min 8 | 484 | 134 | Awake | 15799 | 271.2 | 29.6 | 100.5 | 48.0 | 247 | 1 | 1 |
| B | min 10 | 603 | 167 | Awake | 15799 | 276.9 | 28.3 | 107.2 | 48.1 | 410 | 1 | 1 |
| B | fin | 604 | 167 | Awake | 15799 | 261.2 | 19.4 | 100.6 | 47.9 | 115 | 1 | 1 |

## Pendiente (mínimos cuadrados sobre las muestras del bucle, PSS)
- **Fase A (apagada): +18,8 MB/min.**
- **Fase B (encendida): +8,7 MB/min**, pero casi todo en los primeros 4 min; después está plana.

## Notas
- En A la pantalla estuvo Asleep en todas las muestras. No hubo reencendidos (`eventos.txt`).
- En B, el PID cambió (15799 frente a 12543) porque la app se reinició con `force-stop`. Las dos fases no son el mismo proceso.
- Activities = 1 en todas las muestras de ambas fases. `registros_activity` fue 6–9, sin crecer en el bucle.
- Limitaciones: una sola corrida por fase, solo 10 min. La muestra final de A (357) es más baja que la de 10 min (388), así que la subida no es monótona. Lo de «sin límite» no se puede afirmar con estos datos.

## Archivos
- `logs\muestras.csv`: todas las muestras.
- `logs\eventos.txt`: reencendidos de la pantalla (ninguno).
- `logs\ejecucion.log`: registro de la corrida.
- `logs\raw\`: salida cruda de `dumpsys meminfo` por muestra.
- `logs\medir_pantalla.py`: script del protocolo.
