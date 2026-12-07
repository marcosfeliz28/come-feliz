# Plan de medios mínimo en créditos — Come Feliz (7 dic 2026)

Fuentes: candidata-7 (`/home/user/wt/cand7`), auditorías de Dot en `origin/chatgpt/entrega-total` (48, 159, V5, 27 retenidos, piloto-4, tanda-6 de fotos, press) y las revisiones del lead. Matriz: `MATRIZ-MEDIOS.csv` (92 filas). Huecos de código: `HUECOS-UNIFICACION.md`. No se llamó a ninguna API ni se gastó nada.

## 1. Punto de partida (cifras)

| | Total | En mapa SW-15 (65) |
|---|---:|---:|
| Ejercicios alcanzables | 92 | 65 |
| Con par de fotos aprobado (31 = 28 `cf-sw15-*` + squat, RDL mancuernas, peso muerto barra) | 31 | 29 |
| Sin par aprobado | 61 (57 con muñeco dibujado: 60 stills verificados en montaje, 3 de ellos de ejercicios que sí tienen par; 4 sin nada: lunge, superman, jumping_jack, walk) | 36 (14 con video retenido, 20 con video sin defecto en muestras/PASS, 2 sin nada) |
| Con algún video enviado en la app | 62 | 35 |
| Video RETENIDO (48 o 159) pero reproduciéndose | 21 | 14 |
| Video PASS prelim. (auditoría 48) | 10 | 5 |
| Video «sin defecto en muestras» (159; no certifica) | 31 | 16 |
| Sin ningún video | 30 | 30 (28 con par aprobado por diseño + 2 press) |

Los 21 retenidos incluyen caminata-con-mancuernas, levantarse-del-piso y jumping_jack (marcados REHACER por la auditoría 159). Los «candidatos externos» de Dot (V5) son los mismos jobs que ya están enviados en la app (FICHA.md); la contraprueba de Dot (CRUCE-27) los marca NO_RESUELVE: no son reemplazos gratis.

Precios observados (solo de los documentos de Dot): foto 1,75 cr (tanda-6); Kling 4.0 imagen-a-video 1080p 16:9: 18,75 cr/5 s y 30 cr/8 s; piloto: cotizado = cobrado. **720p: Dot no tiene cotización en sus documentos ⇒ «a cotizar por Dot» (estimador, sin crear trabajo).** Todo el presupuesto de abajo usa 1080p. Argumento de que 720p basta: la app ya recodifica a 1280x720 H.264 (FICHA.md) y las 159 piezas auditadas son 720p. Saldo declarado por Dot: 282,07; «no recargar».

## 2. Nivel 0 — gratis (hacer antes de gastar un crédito)

| # | Acción | Quién | Notas |
|---|---|---|---|
| G1 | Suprimir en la app los videos RETENIDOS (21; 14 en mapa) hasta la retoma, con «Video en revisión» (H2) | lead (código) | Evita mostrar técnica dudosa mientras se producen las fotos. |
| G2 | `routine-run` debe mostrar el par aprobado (28 `cf-sw15-*` hoy no muestran nada) (H1) | lead (código) | Sin crédito. |
| G3 | Vincular `20-subida-banco-marcos` a `cf-sw15-step-ups` si pasa el cotejo de fotogramas (H3) | Dot mira fotogramas; lead vincula | 48: PASS; 159: REVISAR TÉCNICA ⇒ hay que mirarlo. |
| G4 | Fotos gratis desde fotogramas (inicio/fin del extremo del recorrido) de videos NO retenidos, en lugar del muñeco: 20 ejercicios del mapa (incluye `glute_bridge`, `pushup`, `plank`, con video aprobado por Marcos) + `lunge`, `superman`, `walk` (hoy «Imagen no disponible») | Dot (ffmpeg sobre los MP4 del repo) | Calidad 720p, mismo presentador que el video; estilo distinto del par fotográfico aprobado (mujer, ropa negra). Decisión de estilo: lead. Dot revisa antes el clip en fotogramas. |
| G5 | Contraprueba de tomas duplicadas **nunca revisadas** contra el defecto (existen, costo 0): `bicho-muerto` jobs `7c45450f-3f21-44f4-8044-061f2632a051` y `ed0cb647-e582-45b9-87c6-45f6c8b30fce` (el de la app es `cf2c3a97…`, ya NO_RESUELVE); `abdominal-en-maquina` `b62c110a-ab25-426d-9629-612981c39b28`; `extension-de-triceps-en-maquina` `11c9bb9e-4867-4a6e-b30e-9a46ea64479b` (versión sin recortar); `remo-inclinado-con-mancuernas` `2139aace-01f7-4f23-800f-466aaf46c89a` | Dot | Si alguna pasa, ahorra su retoma. Probabilidad baja (CRUCE-27: 0 reparaciones demostradas). |
| G6 | Recortes: **no verificados como gratis**. Candidatos plausibles solo por ser isométricos: `46 plancha-lateral-rodillas` (defecto 2,70–3,40 de 6,08 s; cola 2,68 s) y `49 estiramiento-pantorrilla` (defecto 1,40–2,30 de 4,08 s; cola 1,78 s, probablemente demasiado corta). | Dot mira fotogramas | Si no hay tramo limpio ≥ 2,5 s: retoma. |
| G7 | Opción: variante `mujer` de `46-plancha-lateral-rodillas` (PASS en 48) para `plancha-lateral-corta` | dueño decide | Hoy un solo presentador (marcos). |
| G8 | Fotos ya pagadas por Dot (tanda-6): `dumbbell-side-bend` y `reverse-crunches` finales APROBAR. No son fichas del catálogo (`own-exercises.json` no tiene esos ids): sirven solo si ChatGPT/Claude crean la ficha. | lead | Sin crédito. Los 4 retenidos (face-pull, straight-arm-pulldown, hack calf raise ×2) no se rehacen aquí. |

## 3. Fotos de pago (prioridad por visibilidad en el mapa)

Ejercicios del mapa con video retenido y **sin par aprobado**: 14. Orden por zona (abdomen 3, pantorrillas 3, oblicuos 3, isquiotibiales 2, glúteos 1, sóleo 1, tríceps 1) y porque el par fotográfico es su único medio mientras se suprime el video.

Técnica: GPT Image 2.6 como en tanda-6 (1,75 cr/imagen, un intento por foto). Imagen 1 (inicio): referencia de identidad = un par aprobado cualquiera (misma mujer, ropa negra, gimnasio, luz) + referencia de equipo = el par aprobado más cercano (tabla). Imagen 2 (final): referencia = la imagen 1 aprobada de ese ejercicio (los 4 finales que fallaron en tanda-6 fallaron por giro de torso: pedir mismo ángulo y perfil explícitamente). Alternantes: 1 imagen extra por lado.

| Ejercicio | Img | Referencia de equipo (par aprobado) | Debe mostrar |
|---|---:|---|---|
| patada-de-gluteo-en-cuatro | 2 | `cf-sw15-banded-fire-hydrant` | tres cuartos lateral; extensión de cadera con rodilla y pelvis visibles |
| curl-femoral-sentado | 2 | `cf-sw15-leg-curl` | pivote alineado con la rodilla y rodillo en el tobillo |
| pantorrilla-en-maquina-de-pie | 2 | `cf-sw15-machine-calf-raise` | ambos antepiés y talones separados |
| peso-muerto-rumano-en-smith | 2 | `peso-muerto-rumano-con-mancuernas` + `cf-sw15-smith-machine-calf-raise` | bisagra, cuello neutro |
| plancha-lateral-corta | 2 | (identidad; suelo) | hombro-cadera-rodilla alineados |
| extension-de-triceps-en-maquina | 2 | `cf-sw15-plate-loaded-lateral-raise` | codos anclados; pila visible |
| bicho-muerto | 3 | (suelo) `squat` solo identidad | inicio; diagonal A; diagonal B |
| toques-de-talon | 3 | (suelo) | inicio; toque lado A; toque lado B |
| rotacion-de-torso-en-maquina | 3 | (identidad; máquina) | centro; giro izq; giro der |
| pantorrilla-en-maquina-sentado | 2 | `cf-sw15-seated-single-leg-dumbbell-calf-raise` | antepié apoyado en la plataforma |
| abdominal-en-maquina | 2 | `cf-sw15-leg-curl` (máquina) | palanca y pila |
| rodar-barra-desde-rodillas | 2 | (suelo) | ambas manos, tronco controlado |
| estiramiento-de-pantorrilla-en-pared | 2 | `cf-sw15-single-leg-calf-raise` (pared) | talón trasero apoyado |
| extension-de-cadera-en-maquina | 2 | `cf-sw15-leg-curl` | muslo hacia atrás, rodilla casi fija |

Total: 31 imágenes = **54,25 cr**. Reserva de repetición (30 %, ≈ 9 imágenes) = 15,75 cr. Aceptación observada: 28/32 pares en la primera tanda; 2/6 en tanda-6 (correcciones difíciles). Press plano/cerrado: 4 imágenes (7 cr) solo como lote 3 opcional; **no video IA** (referencias generadas no pasaron; Dot propone rodaje real supervisado, 0 cr).

## 4. Videos: técnica más barata y fiable por tipo de movimiento

| Tipo | Ejemplos | Técnica | Costo/ítem (1080p, 5 s) |
|---|---|---|---:|
| T1 — un sentido, una repetición, máquina o suelo | curl femoral, pantorrillas, ext. tríceps máquina, RDL Smith, plancha lateral, patada | Kling 4.0 imagen-a-video con **fotograma inicial = foto de inicio aprobada y fotograma final = foto final aprobada**, 5 s. Bucle por derivado ffmpeg ida-y-vuelta (0 cr, archivo derivado, original intacto). | 18,75 |
| T2 — alternante | bicho muerto, toques de talón, rotación de torso | **Evitar imagen-a-video** (falló en marcha, bicho muerto y talón). Defecto: **secuencia de fotos en bucle** inicio → A → inicio → B con fundido (componente de app; 0 cr de video; costo = 1 foto extra por lado, ya contada). Plan B solo si Marcos la rechaza: dos clips T1 de un solo lado (cada uno con su foto de lado) unidos = 2 × 18,75 = 37,50 por ejercicio. | 0 (foto) / 37,50 (plan B) |
| T3 — isométrico/estiramiento | pantorrilla en pared | recorte gratis si hay tramo limpio (G6); si no, T1. | 0 / 18,75 |
| T4 — desplazamiento | paso lateral, caminata con mancuernas | fuera de este plan: no existe técnica barata fiable (el piloto mostró que cuesta lo que no se ve). Dejar sin video. | — |

Notas honestas para el lead (no asumí): (a) el ida-y-vuelta de un clip y la unión de dos clips de un lado chocan con la regla de Dot «no espejar, duplicar ni acelerar para ocultar un fallo»; no son espejo ni aceleración y no ocultan un fallo, pero la decisión es tuya. (b) Una pierna/brazo de un solo lado **ya es válido** en los clips retenidos de un solo lado; el plan no los espeja. (c) Resolución: pedir a Dot la cotización de 720p con el mismo modelo y duración; si es menor, usarla (la app reproduce 720p).

## 5. Lotes, pilotos y reglas de parada

**Lote 0 (gratis)** — G1–G8. Sin crédito. Duración: de inmediato.

**Lote 1 (piloto, 69,00 cr)**: fotos de 8 ejercicios (18 imágenes = 31,50 cr) + 2 clips T1 (patada-de-gluteo-en-cuatro y pantorrilla-en-maquina-de-pie = 37,50 cr). T2 en piloto: bicho-muerto y toques-de-talon solo con fotos (0 cr de video; el lead prueba el bucle de fotos). N = 2 por técnica.
- Puerta de lote 1 (revisión del lead, no de Dot): fotos aprobadas por par (mismo ángulo/perfil que el inicio); clips: cada «debe mostrar» de la tabla 3, sin artefactos, ciclo limpio.
- Si 0 de 2 clips T1 pasan: parar videos; pasar T1 a bucle de fotos y no gastar más en video. Si 1 de 2: preguntar al lead antes de seguir. Si 2 de 2: lote 2.
- Si < 50 % de las fotos del lote 1 pasan: parar, el lead corrige el encargo (probable giro de torso) antes de otra imagen.

**Lote 2 (116,50 cr, solo si pasa la puerta)**: fotos de 6 ejercicios (13 imágenes = 22,75 cr) + 5 clips T1 (curl-femoral-sentado, peso-muerto-rumano-en-smith, plancha-lateral-corta, extension-de-triceps-en-maquina, pantorrilla-en-maquina-sentado = 93,75 cr). Rotación de torso: fotos (T2).

**Lote 3 (opcional, solo con saldo y presupuesto restante)**: 3 clips T1 (abdominal-en-maquina, rodar-barra-desde-rodillas, extension-de-cadera-en-maquina = 56,25 cr), press plano/cerrado 4 fotos (7,00 cr). Las máquinas con pila acoplada (abdominal, tríceps máquina) tienen riesgo alto: la pila coherente es lo que falló.

Reglas de parada generales: un intento por ítem; cualquier cargo ≠ cotización ⇒ parar y avisar; nada de reintento, cambio de modelo ni recarga sin visto bueno; parar si el saldo baja de 60; parar el lote si el acumulado supera el tope del lote; no integrar nada.

## 6. Presupuesto

| Concepto | Créditos |
|---|---:|
| Fotos (31 img × 1,75) | 54,25 |
| Videos T1 (7 clips × 18,75, lotes 1–2) | 131,25 |
| **Subtotal lotes 1–2** | **185,50** |
| Reserva de repeticiones (≈ 9 fotos + 2 clips) | 53,25 |
| **Total con reserva** | **238,75** |
| Opcional lote 3 (3 clips + 4 fotos) | 63,25 |

**Tope recomendado: 240 créditos (lotes 1–2 + reserva).** Lote 3 solo si se libera reserva o 720p resulta más barato. Con 720p cotizado menor, el ahorro en los 10 clips (lotes 1–3) se calcula como 10 × (18,75 − precio 720p). Saldo actual declarado 282,07 ⇒ quedan ≥ 42 cr; **no recargar** (indicación de Dot). Tope duro: 260.

## 7. Qué NO se hace
- No se regeneran los 21 «PASS prelim.» ni los 31 «sin defecto en muestras». No se gastan créditos en `marcha-sentado` (sin ficha en `src/`).
- No hay video para los 28 `cf-sw15-*` (par aprobado = su medio por diseño).
- No se prueba imagen-a-video en movimientos alternantes.
- Retomas fuera del mapa (paso-lateral, remo-inclinado, press-vertical, estiramiento-de-pecho, levantarse-del-piso, caminata-con-mancuernas, jumping_jack): sin cotizar; solo si el lead las prioriza después del lote 2.
