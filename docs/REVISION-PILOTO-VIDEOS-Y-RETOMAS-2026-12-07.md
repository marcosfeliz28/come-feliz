# Revisión visual técnica — piloto de 4 videos y 6 correcciones de foto (Come Feliz)

Rama `origin/chatgpt/entrega-total` (fetch forzado: el ref local estaba divergente), carpetas `videos/piloto-4-2026-12-06/` y `fotos/correcciones-tanda-6-2026-12-06/` presentes. Solo lectura, sin generación ni créditos. Frames con ffmpeg (1 fps + muestreo de 2–3 fps en zonas de movimiento). SHA-256 y bytes de los 4 MP4 y de los 6 PNG coinciden con LEEME/PILOTO.csv. Legibilidad a 320 px: juzgada sobre los contactos (la figura completa ocupa ~35–50 % del ancho en los clips de silla; ~70 % en los de suelo).

Contactos: `contacto-videos.png` (8 cuadros por clip, 0–7 s), `contacto-fotos.png` (inicio aprobado | final nuevo; al final hack: inicio/final aprobados | inicio/final nuevos).

## A) Videos (1920x1080, 24 fps, 8,04 s, Kling)

| Clip | Dot | Mi veredicto | Motivo preciso (marca de tiempo) | ¿De acuerdo con Dot? |
|---|---|---|---|---|
| 60-marcha-sentado-marcos | Retenido | **RETENER** | Ejercicio correcto, cuerpo y silla completos, sin artefactos de extremidades. Pero: lifts en 0,5 s, 2,5 s, 4,5-5 s y 7,5 s con siluetas casi idénticas en 0,5/2,5/7,5; la patada de 4,5-5 s lanza el pie muy adelante (movimiento de extensión, no de marcha). No se demuestra alternancia limpia izq-der-izq-der (Dot: I-I-D-I). Mano lejana oculta (solo se ve la mano cercana en el borde del asiento). | Sí |
| 60-marcha-sentado-mujer | 1 candidato con reserva | **RETENER (caso límite)** | Persona, silla y calzado completos; sin fusión de miembros ni pies deslizantes apreciables; mano cercana agarrando el costado del asiento todo el clip; mano lejana oculta por el torso. Tres elevaciones (~1,0-1,5 s, ~3,5-4,5 s, ~6,5 s); la 2.ª tiene forma distinta (pie adelante), la 1.ª y 3.ª son iguales, lo que sugiere D-I-D, pero con la vista 3/4 no puedo verificar qué pierna sube en cada una. Además la elevación es baja (muslo sube ~15-20°) y el pie cruza la línea media; no es una marcha de rodillas. Aprobaría solo si Marcos acepta alternancia inferida y elevación corta. | Parcial: coincido en que es el mejor del lote y en la reserva; mi recomendación por defecto es retener, no aprobar |
| bicho-muerto | Retenido | **RETENER** | Brazos juntos y piernas juntas en todo el clip: a 0 s, 3 s, 4 s, 5 s, 7 s ambos brazos arriba/atrás a la vez y ambas piernas se mueven juntas (rodillas flexionadas a 0-4 s, extendidas a 1-2 s, 5-6 s). Nunca brazo opuesto con pierna opuesta: no es bicho muerto contralateral. Sin artefactos. | Sí |
| toques-de-talon | Retenido | **RETENER** | Postura correcta, ambos pies fijos, sin artefactos. Mano cercana toca el talón en 0-1 s; luego se desliza plana a lo largo del suelo (1,5-4 s) sin tocar; la mano lejana se acerca en 5-6,5 s con la palma abierta junto al calzado, con holgura, sin contacto verificable. Una sola repetición por lado, flexión lateral mínima. No quedan dos contactos alternos demostrados. | Sí (límite: el contacto lejano es dudoso, no ausente) |

Resumen: coincido con Dot en 4/4 retenciones; en la candidata coincido en la reserva pero no recomiendo aprobarla (alternancia no verificable + elevación baja). Alternativa mínima: pedir una toma a 45°-perfil donde se vean ambas manos y ambas piernas. Audio AAC en los 4 originales (si el producto es mudo, derivado sin audio).

## B) Fotos (3504x2336 PNG; GPT Image 2.6)

El LEEME lista 6 archivos: 4 finales corregidos + par nuevo hack-squat-calf-raise (inicio y final). No hay un sexto par aparte (el sexto es el segundo archivo del par hack).

| Foto | Dot | Mi veredicto | Evaluación frente al inicio aprobado (`fotos/candidatos/.../inicio.png`) |
|---|---|---|---|
| dumbbell-side-bend final | Candidata | **APROBAR** | Misma mujer, ropa negra, gimnasio, luz, encuadre y posición de pies. Inclinación lateral clara hacia la mancuerna (mancuerna baja a la rodilla), brazo opuesto desliza por el muslo; fase distinta; sin artefactos de manos ni mancuerna. Leve giro de cabeza/torso hacia cámara, aceptable. |
| face-pull final | Retenida | **RETENER** (límite) | Mismo hombre, ropa, máquina y fondo; técnica final correcta (codos altos, agarres junto a las orejas, cuerda recta). Pero el torso rota ~25° hacia cámara respecto al inicio (de perfil a casi frontal) y la pose parece un doble bíceps frontal; encuadre/ángulo no coinciden con el inicio aprobado. Sin artefactos. |
| reverse-crunches final | Candidata | **APROBAR** | Misma mujer, mat, fondo, luz y plano. Pelvis recogida, rodillas hacia el pecho, glúteos levantados del mat, hombros y brazos apoyados; fase claramente distinta al inicio (muslos verticales). Sin artefactos. |
| straight-arm-pulldown final | Retenida | **RETENER** | Misma mujer y máquina; barra a los muslos con brazos casi rectos y fase distinta. Pero el torso pasa de inclinación de cadera en perfil a erguido y abierto hacia cámara; se pierde la bisagra de cadera del inicio y los codos se ven ligeramente flexionados/abiertos. |
| hack-squat-calf-raise inicio (nuevo) | Retenida como par | **RETENER** | Misma mujer, máquina, ropa y plano (casi idéntico al inicio de la sentadilla hack aprobado), pero no es el inicio de una elevación de talones: suelas planas a media placa, sin talón caído ni estiramiento. |
| hack-squat-calf-raise final (nuevo) | Retenida como par | **RETENER** | Talón elevado visible, pero los pies cambian de posición hacia el borde inferior de la placa respecto al inicio y los dos zapatos quedan solapados; apoyo distinto entre fases. |

Coincido con Dot en las 6 (2 candidatas aprobables, 4 retenidas). El face-pull es el más discutible: si Marcos tolera el giro de torso, la técnica sí es correcta.

## C) Créditos

| Concepto | Declarado | Evidencia | Observación |
|---|---|---|---|
| Piloto video | 120 (4 x 30), saldo 402,07 → 282,07 | `PILOTO.csv`: cotizado 30 y cobrado 30 en las 4 filas = 120 | Sin diferencia cotizado/cobrado. |
| Fotos | 10,50 (6 x 1,75), saldo 412,57 → 402,07 | Solo LEEME (no hay CSV de coste en `correcciones-tanda-6`); 6 x 1,75 = 10,50; 412,57 − 10,50 = 402,07 | Aritmética consistente; no verificable contra recibo (sin CSV). Saldo cuadra: 402,07 inicio de video = final de fotos. |

Sin discrepancias detectadas. Nota: el SHA de straight-arm-pulldown/final.png (737ed1…) difiere del de MANIFIESTO (c4129a…) porque es la versión nueva corregida, no un error.
