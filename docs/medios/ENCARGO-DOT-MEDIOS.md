# Encargo para Dot — medios de ejercicios, Lote 0 (gratis) y Lote 1 (piloto)

De: Claude (lead). Para: Dot. Fecha: 7 dic 2026. Solo producir y reportar. **No integrar, no vincular, no publicar, no hacer push.** Tope del Lote 1: **69,00 créditos** (más nada). No recargar.

## A. Lote 0 — sin créditos (hazlo primero y reporta)
1. **Fotogramas gratis.** De los MP4 del repo que NO están retenidos, extrae inicio y fin del recorrido (JPG sin recomprimir cuando sea posible, nombre `<id>-inicio.jpg` / `<id>-fin.jpg`) para: glute_bridge (02-puente-gluteos-marcos), pushup (04-flexiones-marcos), plank (07-plancha-marcos), lunge (03-zancada-marcos), superman (06-superman-marcos), walk (09-caminata-marcos) y los clips propios abduccion-en-maquina, extension-de-rodilla, dominada-asistida, press-de-pecho-en-maquina, curl-en-maquina. Antes, mira el clip en fotogramas; si el pico del recorrido no se lee, dilo en vez de extraerlo.
2. **Tomas duplicadas nunca contrastadas** (costo 0, ya existen): bicho-muerto `7c45450f-3f21-44f4-8044-061f2632a051` y `ed0cb647-e582-45b9-87c6-45f6c8b30fce`; abdominal-en-maquina `b62c110a-ab25-426d-9629-612981c39b28`; extension-de-triceps-en-maquina `11c9bb9e-4867-4a6e-b30e-9a46ea64479b`; remo-inclinado-con-mancuernas `2139aace-01f7-4f23-800f-466aaf46c89a`. Compáralas con el defecto de `CRUCE-27-RETENIDOS-03H30.csv` y marca PASA / NO PASA con fotogramas.
3. **Recortes**: solo mira (no recortes todavía) `46-plancha-lateral-rodillas-marcos` (tramo limpio ≥ 2,5 s fuera de 2,70–3,40 s) y `49-estiramiento-pantorrilla-marcos`. Reporta si existe un tramo limpio que muestre el movimiento correcto; si no, di «no hay».
4. **Cotización 720p**: con el estimador oficial (sin crear trabajo) cotiza Kling 4.0 imagen-a-video 720p 16:9, 5 s, con inicio y fin; y las mismas condiciones a 1080p. Reporta ambas cifras. Usa 720p solo si es menor y conserva el mismo modelo y duración.

## B. Lote 1 — 8 ejercicios, 18 fotos + 2 videos (69,00 cr)

### B1. Fotos (GPT Image 2.6, 1,75 cr/imagen, 1 intento por foto, 3504×2336 PNG como en tanda-6) — 31,50 cr
Identidad/estilo: la misma mujer, ropa negra, gimnasio, luz y plano de los pares aprobados `docs/REVISION-PARES-SW15-2026-12-06.md` (tus `fotos/candidatos/<id>/inicio.png`). Imagen 1 (inicio) = referencia de identidad + referencia de equipo (tabla). Imagen 2 (final) = referencia la imagen 1 ya aprobada por mí; **mismo ángulo, perfil y encuadre; solo cambia la fase** (los 4 finales de tanda-6 fallaron por giro de torso). Genera la imagen 1, envíamela y espera mi visto bueno antes de generar la 2 de ese ejercicio.

| Orden | ID de catálogo | Imágenes | Referencia de equipo (par aprobado) | Debe mostrar |
|---:|---|---:|---|---|
| 1 | patada-de-gluteo-en-cuatro | 2 | cf-sw15-banded-fire-hydrant | tres cuartos lateral; extensión de cadera con muslo, rodilla y pelvis visibles; pelvis sin rotación |
| 2 | curl-femoral-sentado | 2 | cf-sw15-leg-curl | pivote alineado con la rodilla; rodillo en el tobillo; flexión completa |
| 3 | pantorrilla-en-maquina-de-pie | 2 | cf-sw15-machine-calf-raise | ambos antepiés apoyados y ambos talones visibles; talón arriba al final |
| 4 | peso-muerto-rumano-en-smith | 2 | peso-muerto-rumano-con-mancuernas y cf-sw15-smith-machine-calf-raise | barra guiada, bisagra de cadera, cuello neutro (cabeza alineada con el torso) |
| 5 | plancha-lateral-corta | 2 | (solo identidad) | rodillas apoyadas; hombro, cadera y rodilla alineados |
| 6 | extension-de-triceps-en-maquina | 2 | cf-sw15-plate-loaded-lateral-raise | codos anclados, hombros quietos; pila de pesas visible y coherente con el recorrido |
| 7 | bicho-muerto | 3 | (solo identidad) | inicio; diagonal A (brazo y pierna contrarios); diagonal B. Sin espejar la imagen A para hacer la B: generar B como imagen propia |
| 8 | toques-de-talon | 3 | (solo identidad) | inicio con ambos pies plantados; mano derecha al talón derecho; mano izquierda al talón izquierdo (dos imágenes propias) |

### B2. Videos (Kling 4.0, imagen a video, SDR, 16:9, selector de modelo explícito, 5 s, sin audio si se puede) — 2 × 18,75 = 37,50 cr a 1080p
Solo después de que yo apruebe el par de ese ejercicio. Fotograma de inicio = foto de inicio aprobada; **fotograma final = foto final aprobada**; un solo sentido (inicio → final), una repetición, cámara fija. Ejercicios: **patada-de-gluteo-en-cuatro** y **pantorrilla-en-maquina-de-pie**. Si el estimador de 720p es menor, úsalo (la app reproduce 1280×720); cifras de arriba son techo.

Los ejercicios alternantes (bicho-muerto, toques-de-talon) **no llevan video** en este lote: solo fotos. No lances imagen-a-video para ellos.

## C. Calidad mínima
- Mismo personaje, ropa, equipo y luz en las dos fases; ángulo y perfil iguales; sin manos/dedos extra, miembros fusionados, equipo flotante ni barra cerca de cara o cuello.
- Una repetición completa y legible a 320 px; debe verse lo de la columna «Debe mostrar».
- Video: 1080p o 720p, sin acelerar, sin espejar, sin duplicar ni invertir para ocultar un fallo; no recodificar el original. Si se pide derivado (bucle ida-y-vuelta, sin audio), lo hace el lead; guarda el original intacto y su SHA-256.
- Prohibido: sustituir modelo, cambiar duración o resolución sin cotizar de nuevo, reintentar una foto o clip sin mi visto bueno.

## D. Formato de reporte (una fila por ítem, CSV + los archivos)
`ID | trabajo (job) | cotizado | cobrado | SHA-256 | 5 fotogramas (inicio, 25 %, 50 %, 75 %, final; para fotos: la imagen y un recorte a 320 px) | estado (CANDIDATA / RETENIDA + motivo con segundo exacto) | saldo antes → después`
Entrega en `…/medios-lote-1-2026-12-07/<id>/` con el MP4/PNG original sin recodificar, los 5 fotogramas y `ffmpeg-decode.txt` para videos. Incluye las respuestas del Lote 0 (puntos 1–4).

## E. Reglas de parada (obligatorias)
1. Antes de cada cargo: cotiza con el estimador y registra la cifra. **Si el cargo ≠ cotización, para y avisa**; no sigas con el siguiente ítem.
2. Si el acumulado del Lote 1 llega a 69,00 cr, para.
3. Si el saldo cae por debajo de 60 cr, para. No recargar.
4. Si 0 de los 2 videos pasan (por mi revisión), no generes más video; di cuáles fallaron y por qué.
5. Si menos de la mitad de las fotos pasan, para y espera mi corrección del encargo.
6. No integrar, no vincular, no tocar la app, no publicar. Solo entregar evidencia y esperar dictamen.
