# Biblioteca de ejercicios · QA de fotogramas propios 01

Corte: 28 nov 2026. Cotejo estático por ID de Biblioteca, archivo exacto, equipo, postura y fase. No se usaron dibujos de RepDB, no se generaron imágenes y no se cambió `src`.

## Diez archivos señalados con fotograma propio

| ID Biblioteca | Archivo exacto | Blob Git | Equipo / postura observados | Fase | Dictamen |
|---|---|---|---|---|---|
| `bodyweight-squat` | `posters/01-sentadilla-marcos.jpg` | `1d6f5e213bd833773ec73c784e863444e8ab7da0` | Sin carga; pies completos, brazos al frente, sentadilla profunda. | Trabajo inequívoco. | CUBIERTO |
| `lunge` | `posters/03-zancada-marcos.jpg` | `bcd5805fbfde1dd57c633a0accd5248ea1f3acd7` | Sin carga; zancada frontal, ambas piernas y pies completos. | Descenso inequívoco. | CUBIERTO |
| `walking` | `posters/09-caminata-marcos.jpg` | `a6927d24cf7510327eb011f46b6eec45cde17b7f` | Sin equipo; marcha natural con un pie en contacto. | Paso inequívoco. | CUBIERTO |
| `dumbbell-hip-thrust` | `posters/10-hip-thrust-marcos.jpg` | `48b5807ab27bae9c9cc18a51886c079ae8da81e6` | Una mancuerna sobre pelvis y banco; pies completos. | Fase baja reconocible, no confundir con barra. | CUBIERTO |
| `glute-kickback` | `posters/12-patada-cuadrupedia-marcos.jpg` | `be6cb767547c526f7a23f9bdb2809c4ce1961994` | Cuatro apoyos, sin equipo, rodillas flexionadas. | Solo inicio; no se ve el talón elevado. | CONDICIONAL |
| `banded-lateral-walk` | `posters/15-caminata-lateral-banda-marcos.jpg` | `177cc783c50d70f804d9a2e9b60ca05d2fe5d6be` | Banda circular sobre rodillas y cuarto de sentadilla. | Solo preparación; no se ve paso lateral. | CONDICIONAL |
| `step-ups` | `posters/20-subida-banco-marcos.jpg` | `ccc98efe8708428e73582854f392dbf2bc804c79` | Un pie completo sobre caja, otro en suelo; sin carga. | Inicio reconocible; no muestra extensión final. | CONDICIONAL |
| `dumbbell-front-squat` | `posters/23-sentadilla-frontal-mancuernas-marcos.jpg` | `6e36fd1d875316048adefa56fe100f4b904c8e8e` | Dos mancuernas en rack frontal; cuerpo completo. | Posición inicial; no muestra descenso. | CONDICIONAL |
| `db-bench-press` | `posters/25-press-pecho-mancuernas-marcos.jpg` | `5709f76a4476bd7f95b1f3c1acdb2ba946d26088` | Dos mancuernas y banco plano; pies apoyados. | Extensión superior inequívoca. | CUBIERTO |
| `incline-db-press` | `posters/26-press-inclinado-mancuernas-marcos.jpg` | `d85d11e5dd6c4fb08b1882686ab12f79ae296105` | Dos mancuernas y banco inclinado; cuerpo/equipo completos. | Extensión superior inequívoca. | CUBIERTO |

### Resultado

- **6 cubiertos con fase inequívoca:** `bodyweight-squat`, `lunge`, `walking`, `dumbbell-hip-thrust`, `db-bench-press`, `incline-db-press`.
- **4 condicionales por mostrar solo el inicio:** `glute-kickback`, `banded-lateral-walk`, `step-ups`, `dumbbell-front-squat`.
- Los condicionales pueden servir como póster estático si producto acepta fase inicial, pero no acreditan por sí solos la ejecución del movimiento.

## Cinco parecidos que no cuentan como equivalencias

Mantener fuera hasta abrir/confirmar un archivo que cumpla la ficha exacta:

1. `db-sumo-squat`: Biblioteca pide carga distinta a la variante singular inventariada.
2. `reverse-lunge`: Biblioteca exige mancuernas; la ficha propia no declara equipo.
3. `bulgarian-split-squat`: falta acreditar banco y dos mancuernas.
4. `hammer-curl`: falta resolver bilateral frente a unilateral/alternado.
5. `standing-calf-stretch`: la Biblioteca declara sin equipo; no asumir pared/apoyo si el fotograma cambia la variante.

## Conciliación de las cuatro primeras muestras

Las cuatro siguen realmente faltantes y no deben sustituirse por variantes parecidas:

| ID | Por qué sigue faltante |
|---|---|
| `chin-ups` | No hay póster propio exacto de dominada supina. |
| `incline-bench-press` | Requiere **barra** y banco inclinado; `incline-db-press` usa mancuernas. |
| `face-pull` | Requiere cuerda y polea alta; no hay fotograma propio exacto. |
| `cable-lateral-raise` | Requiere polea baja unilateral; `lateral-raise` existente usa mancuernas. |

Estas cuatro son una propuesta de muestra, no una autorización de generación. Aplicar el cuerpo, perfil, luz y halo del `MODELO-APROBADO-navaja.jpg` cuando Marcos apruebe continuar.

## Límites

- Revisión de pósteres estáticos, no reproducción de video.
- Sin validación técnica de coach.
- Sin prueba en app o teléfono.
- Sin integración, publicación ni créditos.
