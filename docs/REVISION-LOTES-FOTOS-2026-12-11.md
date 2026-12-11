# Revisión de los 3 lotes de fotos nocturnas de ChatGPT — 2026-12-11

Revisión **solo lectura**: no se integró nada, no se tocó la app ni el repo salvo este informe y las hojas de contacto, y no se gastaron créditos.

- **Origen:** los tres documentos de entrega de la rama `origin/chatgpt/entrega-total` (`FOTOS-LOTE-NOCHE`, `FOTOS-LOTE-02-NOCHE`, `FOTOS-LOTE-03-NOCHE`, 2026-12-10).
- **Archivos:** los 60 PNG (30 pares) se descargaron de Google Drive y se verificaron uno a uno con `sha256sum` contra el hash de la entrega: **60 de 60 coinciden**. No falta ninguno.
- **Formato:** 58 archivos son 1086×1448 (3:4). Los 2 de `elevacion-sentada-disco` (#81) son 1536×1024 (3:2, la «excepción horizontal» que anunció ChatGPT).
- **Método:** cada archivo se vio a tamaño completo. Además se recortaron y revisaron de cerca las manos y agarres (curls, muñeca, press, jalones, patadas de glúteo, sentadillas Smith) y zapatos/shorts (logos). Hojas de contacto en `docs/medios/revision-lotes-2026-12-11/` (`hoja-1.jpg` a `hoja-5.jpg`, 6 ejercicios por hoja, inicio | fin).
- **Criterios:** las reglas del dueño de `REVISION-FASE1-FOTOS-2026-12-10.md` §5-§6 (un solo modelo masculino con camiseta verde y short azul marino, fondo claro, sin logos, 3:4, equipo y técnica correctos, manos anatómicas con agarre, apoyos visibles, fases claramente distintas con la misma máquina, sin cortes ni miembros flotantes).
- **Fondo (misma métrica que Fase 1):** promedio de gris de los bordes superior y laterales en 0–255; claro ≥140, medio 80–139, oscuro <80. **Ninguna de las 30 fotos de inicio es oscura**: 28 salen claras (142-213) y 2 medias (#81 con 128 y curl inclinado con 135). Todos los ejercicios de la lista «rehacer por fondo oscuro» de §6.B que vuelven aquí quedan ahora en claro o medio; ninguno dispara reserva por fondo. El fondo «medio» no estaba en la lista obligatoria de rehacer de §6, pero §5 pide fondo claro cálido en toda la serie: eso lo decide Marcos y lo anoto en cada fila.
- **Regla de nota:** **A** = integrable tal cual. **B** = integrable con una reserva concreta (se dice cuál). **C** = rehacer.
- **Falta una fuente:** `docs/medios/plan-fotos-dot-2026-12-10.csv` **no existe** en este repo ni en ninguna rama remota (`git ls-tree` de todas las ramas). No pude verificar `id_destino` contra el CSV: lo que digo sobre destinos viene de las notas de ChatGPT, no del CSV.

## Resultado

**23 A (integrar) · 6 B (usable con reserva) · 1 C (rehacer).**

| Lote | A | B | C |
|---|---|---|---|
| 1 (10 pares) | 9 | 0 | 1 |
| 2 (10 pares) | 10 | 0 | 0 |
| 3 (10 pares) | 4 | 6 | 0 |
| **Total** | **23** | **6** | **1** |

Los seis B tienen barba y todos serían A en técnica: #39, #51, #138 y #139 solo tienen la reserva de «un solo modelo» (ver abajo); #48 y #49 tienen además fases poco distinguibles. Si Marcos acepta al hombre con barba, pasan a A esos cuatro y el total sería 27 A, 2 B, 1 C.

**Defectos que el dueño reportó antes (no encontrados en estas tomas nuevas; no sé qué imagen concreta vio él):**

- **Patadas de glúteo (los dos pares nuevos, «en cuatro apoyos» y #170 en polea):** sin defecto. En cuatro apoyos: ambas manos planas con cinco dedos sobre la esterilla y rodilla de apoyo visible en inicio y fin; el fin levanta la pierna con la rodilla a ~90°. En polea: ambas manos agarran el poste con los cuatro dedos y el pulgar, tobillera y cable coherentes, pie de apoyo en el suelo en las dos fases; zapatos revisados de cerca: **sin logo Nike**.
- **Sentadilla en Smith:** sin defecto en el par nuevo. Barra sobre el trapecio con ambas manos cerradas sobre ella, bajada clara, pies apoyados, estudio gris claro. La sentadilla hack en Smith (barra por detrás de las piernas) también cumple: ambas manos cierran sobre la barra en las dos fases, pies completos, barra baja con el cuerpo.
- **Curl con mano mal dibujada:** no encontrado. Revisé a tamaño completo las manos de #32, #39 y #41 (curls) y #48, #49, #50, #51 (muñeca): todas anatómicas, cuatro dedos más pulgar con agarre cerrado sobre mancuerna, barra o cuerda. ChatGPT ya dijo que el #40 (retenido, no está en estos lotes) no es necesariamente ese curl.

## Tabla por par

«SHA ok» = el SHA-256 de ambos archivos del par coincide con el de la entrega (sí en los 30). Entre paréntesis, el valor de fondo (métrica de arriba).

| Id | Ejercicio | Nota | Incidencia / reserva | SHA ok |
|---|---|---|---|---|
| — | Sentadilla en Smith (`smith-machine-squat`) | A | Sin defectos. Estudio gris claro (190). | sí |
| 59 | Sentadilla hack en Smith (`sentadilla-hack-smith`) | A | Técnica y agarre correctos (revisados de cerca). Fondo claro (142) pero es un gimnasio con planta, ventanal y rack, distinto al estudio de la Smith normal. | sí |
| — | Patada de glúteo en cuatro apoyos (`patada-de-gluteo-en-cuatro`) | A | Sin defectos (ver arriba). Fondo claro (182). | sí |
| 170 | Patada de glúteo en polea (`patada-gluteo-polea`) | A | Sin defectos, sin logo. Fondo (152). Según ChatGPT sigue sin `id_destino` (no verificable, falta el CSV): asignar ficha antes de integrar. | sí |
| 81 | Elevación sentada con disco (`elevacion-sentada-disco`) | C | Rehacer. (1) Short **naranja** y hombre **con barba**, rompen «un solo modelo, short azul marino». (2) Fondo saturado terracota/verde con luz dramática, el más bajo de la tanda (128, medio). (3) 3:2 (1536×1024), no 3:4. (4) Inicio y fin casi iguales (solo se elevan un poco los talones). Lo bueno: ambos pies sobre el bloque, disco sobre los muslos, mismo banco. | sí |
| — | Elevación lateral con mancuernas | A | Sin defectos. Fondo claro (204); ambas manos con agarre, brazos a la altura del hombro. | sí |
| 174 | Aducción en polea (`aduccion-polea`) | A | El pie de apoyo está en las dos fases (defecto anterior corregido); mano al poste, otra en la cadera. Fondo claro (187). | sí |
| 126 | Apertura posterior unilateral en polea | A | Agarre en asa D correcto. Reserva menor: la máquina queda cortada por el borde izquierdo y superior; el sujeto está completo. Fondo claro (193). | sí |
| 135 | Remo de deltoides posterior en Smith | A | Barra a la altura de la rodilla → al pecho, codos abiertos, agarre visible. Fondo claro (179). | sí |
| 157 | Jalón frontal cerrado (maneral V) | A | Maneral V con agarre neutro cerrado; la pila de pesas se eleva en el fin. El cable pasa frente a la cara en el fin (geometría de la polea). Fondo claro (213). | sí |
| 21 | Elevación frontal unilateral en polea | A | Brazo abajo → brazo a la altura del hombro con asa D; otra mano libre. Fondo beige claro (183). | sí |
| 28 | Press de hombros sentado en Smith | A | Barra a la clavícula → brazos extendidos, respaldo, pies apoyados. Fondo claro (200). | sí |
| 41 | Curl martillo en polea baja (cuerda) | A | Técnica y manos correctas. Notas menores: el hombre queda cerca del borde izquierdo (sin cortar) y el gimnasio de fondo es concurrido pero luminoso (184); marcas diminutas tono sobre tono en las zapatillas, ilegibles. | sí |
| 50 | Flexión de muñeca con barra | A | Antebrazos sobre los muslos, palmas arriba; inicio muñeca abierta → fin flexionada, diferencia clara. Camiseta de un verde más vivo que la media. Fondo claro (169). | sí |
| 114 | Encogimiento en polea (barra recta) | A | Hombros normales → elevados, ambas manos agarran la barra. Fondo gimnasio con piso oscuro pero claro por la métrica (154); marca diminuta ilegible en el short. | sí |
| 117 | Encogimiento en Smith | A | Hombros elevados y la barra sube; agarre visible. Reserva menor: los extremos de la barra salen por el borde del cuadro; camiseta de verde más claro. Fondo claro (175). | sí |
| 141 | Press cerrado inclinado con barra libre | A | Agarre estrecho visible, baja al pecho → brazos extendidos, pies apoyados. Gimnasio con ventanas (171). Discos con la numeración «101» (no es marca). Camiseta verde más vivo. | sí |
| 142 | Press cerrado plano en Smith | A | Barra al pecho → extendida, agarre cerrado, pies apoyados. Gimnasio claro (172). | sí |
| 161 | Peso muerto convencional en Smith | A | Barra a media espinilla → de pie con la barra en los muslos; ambas manos con agarre, pies completos. Reserva menor: el inicio se parece a una sentadilla (cadera baja, tronco erguido). Fondo beige (165). | sí |
| 175 | Aducción de cadera sentada en máquina | A | Piernas abiertas → cerradas, manos en las empuñaduras, pies en las plataformas, la pila sube. Fondo claro (189). | sí |
| 32 | Curl inclinado con mancuernas | A | Técnica y manos correctas. Fondo **medio** (135): suelo negro, racks y muro de discos; es el más oscuro de los pares de hombre. En el inicio la mano derecha queda parcialmente tras la rodilla. | sí |
| 39 | Curl predicador unilateral con mancuerna | B | Técnica y manos correctas (otra mano con cinco dedos sobre el pad). Reserva: hombre **con barba**, no es el mismo modelo que la mayoría. Fondo (167). | sí |
| 48 | Extensión de muñeca con barra | B | Reservas: (1) las dos fases difieren muy poco (la barra sube ~50 px, la muñeca casi no cambia): fases no «claramente distintas»; (2) hombre **con barba**. Agarre y pad bien. Fondo claro (150). | sí |
| 49 | Extensión unilateral de muñeca con mancuerna | B | Reservas: (1) fases poco distinguibles (la mano sube unos 70 px); (2) hombre **con barba**. Fondo (147). | sí |
| 51 | Flexión unilateral de muñeca con mancuerna | B | Reserva única: hombre **con barba**. Técnica correcta, muñeca caída → flexionada con contraste claro; otra mano en la rodilla con cinco dedos. Fondo (149). | sí |
| 78 | Elevación de talones sentado con barra | A | Talones bajos → elevados, almohadilla sobre los muslos, ambos pies sobre el bloque. Estudio claro (202). | sí |
| 106 | Elevación de piernas en banco plano | A | Piernas horizontales → elevadas ~70°, manos al borde del banco, cabeza apoyada. Vista cenital con mucho suelo vacío abajo (composición). Fondo claro (167). | sí |
| 138 | Jalón de tríceps unilateral con asa D | B | Reserva única: hombre **con barba**. Codo a 90° → brazo extendido, asa D bien agarrada, otra mano en la cadera. Fondo (171). | sí |
| 139 | Jalón bilateral de tríceps con cuerda | B | Reservas: hombre **con barba**; en el fin la cuerda izquierda cruza en diagonal sobre el muslo (menor). Ambas manos con agarre. Fondo (205). | sí |
| 171 | Abducción de cadera de pie en polea | A | Piernas juntas → pierna abducida con tobillera, el cable cruza bien por delante de la pierna de apoyo, mano al poste. Fondo claro (176). | sí |

En el lote 1, los pares de sentadilla Smith, patada en cuatro apoyos y elevación lateral no traen número de ejercicio en la entrega (la nota de ChatGPT habla de #72, #59 y #119 v2 sin decir cuál es cuál); el #59 de la sentadilla hack sale de la tabla de Fase 1.

## Reservas que afectan a toda la tanda

1. **«Un solo modelo masculino» (regla §6.A.2):** el rostro cambia de un par a otro (ya lo notó la revisión de Fase 1: 5-6 caras) y **seis pares tienen barba** (#39, #48, #49, #51, #138, #139; más #81). Por eso esos seis son B aunque su técnica sea correcta. ChatGPT debe fijar una sola cara de referencia (con o sin barba) antes de generar más.
2. **Tono de la camiseta:** de verde bosque (la mayoría) a un verde más vivo (#50, #117, #141). Cosmético.
3. **Logos:** no hay logos legibles; solo marcas diminutas tono sobre tono en las zapatillas de #41 y el short de #114.
4. **Destinos:** #170, #81 y las piezas con alias (p. ej. `curl-martillo`) siguen sin ficha según ChatGPT; no verificable sin el CSV.

## Qué pedir a ChatGPT que rehaga

**Rehacer (C):**
- **#81 Elevación sentada con disco:** 3:4 vertical (1086×1448), mismo hombre con short azul marino (sin naranja ni barba), fondo claro neutro (beige o gris), mismo banco, bloque y disco; fase final con talones claramente elevados y apoyo de ambos pies visible.

**Opcional (B), para uniformar:**
- Los seis pares con barba (#39, #48, #49, #51, #138, #139): rehacer con el hombre sin barba, o decidir aceptar al hombre con barba y dejar solo la mejora de fases en #48 y #49.
- **#48 y #49 (extensión de muñeca):** marcar más el contraste entre las fases (muñeca claramente caída vs. extendida).

**Integrar ya (A, 23 pares):** todos los demás, una vez asignado destino a los que no lo tienen.
