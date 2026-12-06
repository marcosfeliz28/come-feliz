# Come Feliz correcciones focales de banco y abducción

Instantánea saneada de la página de trabajo. Actualización de fuente: 2026-12-05T15:52:33.156292Z (UTC). Se omitieron enlaces privados y referencias internas de conversaciones. El texto histórico no autoriza nuevas tareas ni sustituye el estado del manifiesto actual.

Documento privado de preproducción para corregir únicamente los dos defectos confirmados en los pilotos de subida al banco y abducción con minibanda. Las variantes, el encuadre, los atletas y el estilo permanecen bloqueados. No autoriza generación, integración ni sustitución por ejercicios parecidos.
# Evidencia verificada
| Elemento | Evidencia | Decisión |
|---|---|---|
| Base de catálogo | Commit `1216fe35c1020e7ec0309402dbb034b029e2bc79` | Fuente obligatoria para el cierre ES/EN |
| Fichas | `src/data/own-exercises.json`, blob `5e50c1645c7b031b7d4ee918d922b337a489895c` | Se cotejaron `cf-sw15-step-ups` y `cf-sw15-banded-standing-hip-abduction` |
| Banco | [02 Subida banco revisión] (archivo histórico privado) | Corregir solamente apoyo y lectura de la fase final |
| Abducción | [03 Abducción banda revisión] (archivo histórico privado) | Corregir solamente continuidad de banda y alineación |
| Curl | [01 Curl polea muestra] (archivo histórico privado) | Candidato solamente; no aprobado por Marcos |
## Cierre exacto de la ficha de banco
ES: «Sube impulsándote con la pierna que está en el banco y termina erguido sin saltar. Desciende con control y repite; trabaja ambos lados.»
EN: “Step up using the leg on the bench and finish upright without jumping. Step down under control and repeat; train both sides.”
La ficha no exige apoyar ambos pies sobre el banco. El cierre debe mostrar una posición erguida, estable y sin salto, sin convertir el movimiento en una variante con elevación de rodilla.
## Cierre exacto de la ficha de abducción
ES: «Separa la otra pierna hacia el lado con un recorrido corto. Mantén la pelvis nivelada y la punta del pie al frente. Vuelve lento hasta recuperar el ancho inicial sin soltar la tensión.»
EN: “Move your other leg a short distance to the side. Keep your pelvis level and your toes pointing forward. Return slowly to your starting stance without releasing the band tension.”
# Prompt focal A Subida a banco
```text
Edita exclusivamente el piloto 02-Subida-banco-revision.png. Conserva exactamente al mismo atleta, rostro, edad aparente, físico, ropa, calzado, iluminación, gimnasio, banco, cámara, distancia focal, composición horizontal de dos fases y acabado fotográfico editorial 2K. No rediseñes el ejercicio ni cambies la variante Bodyweight step-up / Subida a banco sin carga.

Fase inicial: atleta frente al mismo banco bajo y estable; el pie de trabajo completo queda firmemente apoyado sobre la superficie, centrado y sin talón ni antepié fuera. El pie posterior permanece en el suelo sin impulso ni rebote. Rodilla delantera alineada con el pie y tronco estable.

Fase final: el atleta sube usando la pierna apoyada y termina erguido, estable y sin saltar. Mantén el pie de trabajo completo y firme sobre el banco, cadera y rodilla de apoyo extendidas con control, torso vertical y centro de masa claramente sobre la pierna de trabajo. La pierna posterior acompaña de forma natural y secundaria, sin quedar flotando lateralmente ni sugerir salto. No obligues a apoyar ambos pies sobre el banco: la ficha no lo exige. No conviertas el cierre en knee drive, zancada, salto al cajón ni otra variante.

Modificar únicamente el apoyo y la claridad de la fase final. Preservar encuadre, anatomía, proporciones, dirección de luz, banco y todos los demás detalles. Cuerpo completo y banco completo dentro del cuadro. Sin texto, logos ni marcas de agua.

Rechazar si cambia la altura o forma del banco, si el pie queda parcialmente fuera, si la pierna del suelo impulsa el movimiento, si aparece un salto, si se eleva deliberadamente la rodilla posterior o si la postura final no está erguida.
```
# Prompt focal B Abducción con minibanda
```text
Edita exclusivamente el piloto 03-Abduccion-banda-revision.png. Conserva exactamente a la misma atleta, rostro, físico, ropa, calzado, gimnasio, soporte vertical, cámara, composición horizontal de dos fases, iluminación y acabado fotográfico editorial 2K. No cambies la variante Standing hip abduction with a miniband / Abducción de cadera de pie con minibanda.

En ambas fases usa la misma minibanda cerrada, continua y físicamente coherente, colocada por encima de ambas rodillas. La banda debe rodear los dos muslos y conservar el mismo color, ancho, material y altura. No puede convertirse en una tira, cruzarse en diagonal, romperse, desaparecer detrás de una pierna de forma imposible ni cambiar de posición entre fases.

Fase inicial: junto al mismo apoyo estable, peso sobre una pierna, pies separados lo suficiente para mantener una tensión ligera y continua; pelvis nivelada, torso vertical y dedos al frente.

Fase final: separa la pierna libre una distancia corta hacia el lado, aproximadamente 25–35 grados, sin buscar amplitud extra. Mantén la pelvis nivelada, tronco casi vertical, rodilla de apoyo suave, pierna móvil controlada y punta del pie mirando al frente. La mano conserva el mismo apoyo. La minibanda aumenta su tensión de forma natural sin deformarse.

Modificar únicamente la continuidad de la banda y la alineación de pelvis, tronco y pie. Preservar encuadre, atleta, anatomía, soporte, fondo y luz. Cuerpo completo y ambos pies visibles. Sin texto, logos ni marcas de agua.

Rechazar si la atleta inclina el tronco, eleva un lado de la pelvis, rota los dedos hacia afuera, abre excesivamente la pierna, pierde el apoyo o si la banda cambia de tipo, altura o continuidad.
```
# Matriz de aceptación A y B
| Control | A Banco | B Abducción |
|---|---|---|
| Identidad | `cf-sw15-step-ups` sin sustitución | `cf-sw15-banded-standing-hip-abduction` sin sustitución |
| Inicio | Pie entero en banco estable; pie posterior sin rebote | Minibanda continua sobre rodillas; tensión inicial visible |
| Final | Erguido y estable, sin salto; no exigir ambos pies apoyados | Recorrido corto; pelvis nivelada; dedos al frente |
| Continuidad | Mismo banco, atleta, cámara y luz | Misma banda, atleta, apoyo, cámara y luz |
| Lectura móvil | Pie completo, banco y dos fases distinguibles a 360 px | Banda, pelvis y dirección de pierna distinguibles a 360 px |
| Descarte | Pie fuera, salto, knee drive, banco distinto o fase ambigua | Banda rota/diagonal, hip hike, tronco inclinado o pie rotado |
| Estado | HOLD hasta nueva revisión visual | HOLD hasta nueva revisión visual |
# Reglas para los lotes
- Prohibido sustituir cualquiera de los dos ejercicios por una variante parecida.
- Conservar los originales y registrar SHA-256 de cada nueva candidata.
- Revisar a resolución completa y a 360 px antes de presentar.
- No marcar una pieza como aprobada por el usuario sin respuesta explícita de Marcos sobre esos bytes exactos.
- El curl mantiene agarre supino, polea baja y encuadre como candidato técnico; no está aprobado por Marcos.
- No generar, publicar ni integrar desde este documento.
