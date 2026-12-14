# QA encargo 83 · candidata 44 (8 videos nuevos) · ZTE Z2473

APK compilado desde `cand44` (2bcc7d07), sin caché de Metro, con el marcador `qa-compras-plan-demo` verificado dentro del bundle. SHA-256 del APK: `8e8fd1c967848884eefc8e8410ab972b38d06eaa266744cd54c20989a5cfcf75`. Solo se usó la app QA `com.marcosfeliz.comefeliz.qa`; sin créditos, sin despliegues.

## 83.1 Los 8 videos en la ficha: PASA
En cada ficha (enlace `comefeliz-qa://exercise?id=…`) se tocó el botón de reproducir y se capturaron ~18–20 fotogramas durante 12 s sobre la tarjeta del video.

| Ejercicio | Fotogramas negros | Pares con movimiento |
|---|---|---|
| Press de pecho en el piso | 0 | 17 de 17 |
| Sentadilla frontal con barra | 0 | 18 de 19 |
| Sentadilla en máquina hack | 0 | 17 de 19 |
| Buenos días con barra | 0 | 17 de 17 |
| Remo sentado en polea baja | 0 | 5 de 18 * |
| Jalón unilateral en polea alta | 0 | 4 de 18 * |
| Fondos en paralelas | 0 | 16 de 19 |
| Curl predicador con barra Z | 0 | 17 de 17 |

\* El movimiento es de menor amplitud con el umbral de la primera medición; se repitió con 25 capturas cada 0,25 s y una región mayor: remo y jalón cambian de forma periódica y repetida (diferencia 3–6 de brillo, ciclo ~1,7 s), sin cortes ni pantalla negra. Capturas visuales (remo y jalón: «Reproduciendo», atleta en movimiento) en `mont_remo_jalon.png`.
Límite: «sin cortes» se midió por brillo y diferencia entre fotogramas, no con audio ni con una reproducción de minutos.

## 83.2 En una rutina: PASA (con una salvedad)
Rutina de prueba «QA83 videos» con los 8 ejercicios (creada en la app QA). En «Ver técnica» de cada uno de los 8 pasos aparece «Ver la demostración: <ejercicio>» (el video) y **no** el par de fotos Inicio/Final (`rutina83.json`, `hay_Final_foto: false` en los 8). Esto incluye sentadilla frontal (1), hack (2) y jalón unilateral (6): ahora muestran video en la rutina.
Salvedad: la reproducción dentro de la rutina solo la capturé con movimiento en el paso 8 (curl predicador, `rut_play_1.png`: «Reproduciendo»); en los otros pasos comprobé que el botón de video existe, no que reproduzca (la reproducción sí quedó probada en la ficha).
La rutina «QA83 videos» queda guardada en la app QA (no se borró nada).

## 83.3 Tamaño frente a la C39
| | APK | Instalada (`du -sk` del directorio) |
|---|---|---|
| C39 | 244.414.550 B | 238.747 KB |
| C44 | 258.581.808 B | 252.599 KB |
| Diferencia | +14.167.258 B (+14,2 MB, +5,8 %) | +13.852 KB (+13,5 MB, +5,8 %) |

El `du` no incluye la carpeta oat (ilegible sin root); sirve para comparar, no como espacio total exacto.

## Pendiente / no probado
- Reproducción en rutina de los pasos 1–7 (solo existencia del botón).
- Conteo de series/comidas antes y después (no tomado): NO PROBADO.
