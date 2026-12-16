# Cotejo del mapa corporal de 21 zonas · 16-dic-2026

## Resultado ejecutivo

- **Evidencia de listas: completa.** La carpeta recuperada contiene 21 pares `zone-*.png` + `zone-*.xml`, uno por cada zona de d52, y `zone-results.tsv`. Las 21 capturas PNG tienen contenido (107 981–147 777 bytes).
- **Correspondencia con d52: coincide.** El cotejo automatizado encontró 21 filas, 21 PNG no vacíos y 0 nombres de ejercicio ausentes en los XML. Los conteos y nombres observados coinciden con la tabla curada `DIRECT` de `src/data/sw15Atlas.ts:65-86`; las cuatro zonas sin lista directa son Aductores, Cuello, Zona lumbar y Tibial anterior.
- **Abductores: no aprobar aún la geometría.** La lista de cinco ejercicios y el rótulo “Abductores (zona lateral)” corresponden a abducción de cadera/glúteo medio-menor. Sin embargo, el overlay de referencia dibuja `hipAbductors` como una tira larga del **muslo lateral**, mientras d52 dibuja una cuña de **cadera/glúteo lateral** (`src/lib/bodyMap21.ts:95-98`). No son la misma región visual.
- **Falta de evidencia puntual:** existe `map-back-selected.xml`, pero no una captura `map-back-selected.png`. Por ello queda **NO PROBADO en imagen de dispositivo** qué región se resalta al pulsar Abductores. No hace falta recuperar nada para validar las listas; solo hace falta esa captura si se exige demostrar el resaltado renderizado.

## Base y trazabilidad

- Encargo recuperado desde Git porque no estaba materializado en el árbol de trabajo: commit `ba3c695ffa47887a507ab7056b50fe8b632fe382`, 2026-12-16T01:15:22Z; blob `b1626826b7254c5d0adfee4ea8b6b237c9e38df0` de `docs/ENCARGO-CHATGPT-TODO-2026-12-16.md`.
- d52 cotejada: commit `0008ee89ca0ae952dabafb8a7dd50378a455bbdb`.
- Definición de 21 zonas: `src/lib/bodyMap21.ts:26-110`; blob Git `720040ec28490df8820e5b3df7d754c4e48a1cfc`.
- Listas directas: `src/data/sw15Atlas.ts:41-86,109-121`; blob Git `3997809dfc0997d6d46670ab4c30afa3e5b0dcdf`.
- El encargo recuperado pide cotejar “la lista de ejercicios por zona ... para las 21 zonas” y confirmar la tira de Abductores “muslo vs cadera” contra `docs/medios/humanoide-21-zonas/overlay-espalda.jpg`.

## Lista observada por zona

| Zona | Directos | Ejercicios observados |
|---|---:|---|
| Abdomen | 4 | Abdominal en máquina; Bicho muerto; Plancha; Rodar barra desde las rodillas |
| Abductores (zona lateral) | 5 | Abducción de cadera acostado de lado; Abducción de cadera de pie con minibanda; Abducción de cadera en máquina; Elevación lateral de rodilla en cuadrupedia con banda; Pasos laterales con minibanda por encima de las rodillas |
| Aductores (zona interna) | 0 | Estado vacío |
| Antebrazo | 4 | Curl inverso con barra; Curl inverso en polea; Curl predicador inverso con barra; Curl predicador inverso en polea |
| Bíceps | 5 | Curl de bíceps con barra; Curl de bíceps con mancuernas; Curl de bíceps en máquina; Curl de bíceps en polea baja; Curl de concentración con mancuerna |
| Cuádriceps | 5 | Extensión de rodilla en máquina; Nórdico inverso; Sentadilla hack; Sentadilla frontal con barra; Subida a banco sin carga |
| Cuello | 0 | Estado vacío |
| Deltoide frontal | 2 | Elevación frontal de pie con barra recta; Elevación frontal con una mancuerna |
| Deltoide lateral | 5 | Elevación lateral a una mano en polea; Elevación lateral con mancuerna acostado de lado; Elevación lateral con mancuernas; Elevación lateral en máquina de discos; Elevación lateral sentado con mancuernas |
| Deltoide posterior | 4 | Apertura horizontal con banda; Apertura posterior con mancuernas; Apertura posterior en máquina; Remo inclinado con barra y codos abiertos |
| Dorsal ancho | 4 | Dominada asistida en máquina; Jalón al pecho en máquina; Jalón unilateral en polea alta; Remo con dos mancuernas con pecho apoyado |
| Glúteos | 5 | Empuje de cadera con barra; Extensión de cadera en máquina; Patada de glúteo en cuatro apoyos; Puente con mancuerna; Puente de glúteos |
| Isquiotibiales | 5 | Curl femoral de pie a una pierna con minibanda; Curl femoral sentado; Curl femoral tumbado boca abajo en máquina; Peso muerto rumano con mancuernas; Peso muerto rumano en máquina guiada |
| Zona lumbar | 0 | Estado vacío |
| Oblicuos | 4 | Plancha lateral con rodillas; Press Pallof en polea; Rotación de torso en máquina; Toques de talón |
| Pantorrillas | 6 | Elevación de talón de pie a una pierna; Elevación de talones de pie; Elevación de talones en Smith; Estiramiento de pantorrilla en pared; Pantorrilla en máquina de pie; Pantorrilla en máquina sentada |
| Pectoral | 5 | Apertura en máquina; Flexiones; Press de pecho en el piso; Press de pecho en máquina; Press plano con barra |
| Sóleo | 4 | Elevación de talón sentado a una pierna con mancuerna; Elevación de talones de pie con mancuernas; Elevación de talones en máquina de pie; Pantorrilla en máquina sentado |
| Tibial anterior | 0 | Estado vacío |
| Trapecio | 2 | Encogimiento de hombros con barra; Encogimiento de hombros con mancuernas |
| Tríceps | 5 | Extensión de tríceps con mancuerna; Extensión de tríceps en máquina; Extensión de tríceps hacia atrás en polea; Fondos en banco; Press cerrado con barra |

## Abductores: muslo vs cadera

1. El overlay original mide 900×1600. Su región magenta `hipAbductors` recorre el costado del muslo, desde debajo del glúteo hacia la rodilla.
2. d52 usa un lienzo 1440×2560. La zona `hipAbductors` ocupa aproximadamente `x=521..653`, `y=1044..1191` por el lado izquierdo (`bodyMap21.ts:95-98`). Proyectada al overlay a escala 0,625 queda en `x≈326..408`, `y≈653..744`: una cuña superior, junto a cadera/glúteo, no la tira lateral del muslo.
3. La regla editorial de d52 identifica Abductores con “glúteos medio/menor” (`sw15Atlas.ts:57`) y sus cinco movimientos son abducciones de cadera (`sw15Atlas.ts:82-84`). Esa semántica es compatible con la cuña de cadera de d52, no con una banda larga de muslo lateral.
4. Conclusión: **overlay y d52 divergen**. No debe afirmarse que la tira aprobada se conservó. La decisión es editorial/anatómica, no una cuestión que otra captura pueda resolver.

Pregunta exacta para Marcos: **“¿Quieres que Abductores conserve la lista actual de abducción de cadera/glúteo medio-menor y la cuña de cadera de d52, o que respete la tira larga de muslo lateral del overlay? Si eliges la tira, ¿qué estructura y qué ejercicios debe representar, dado que esa tira se aproxima a la fascia lata/banda iliotibial y no al vientre de los abductores de cadera?”**

## Evidencia seleccionada y sanitización

- `abductores-lista-sanitizada.png`: copia byte a byte de `zone-abductores.png`; muestra rótulo, conteo y cinco ejercicios. No contiene nombre, cuenta, identificador, notificación personal ni datos de salud.
- `mapa-21-zonas-sanitizada.png`: copia byte a byte de `a11y-zte-map.png`; muestra la vista frontal y los controles del mapa. No contiene datos personales.
- El overlay no se duplicó porque el original es JPG; se referencia por ruta y hash en `hashes-originales.txt`.
- “Sanitizada” significa selección tras inspección visual; no se alteraron píxeles ni metadatos, de modo que los SHA-256 de las copias PNG coinciden con los originales.

## Criterio de cierre

- **PASA:** hay evidencia de lista para las 21 zonas; conteos y nombres concuerdan con d52.
- **PASA con estado vacío explícito:** Aductores, Cuello, Zona lumbar y Tibial anterior muestran 0 ejercicios directos, igual que d52 al no tener entrada curada.
- **FALLA / requiere decisión:** la geometría de Abductores no conserva la tira del overlay.
- **NO PROBADO:** resaltado de Abductores renderizado en dispositivo, por ausencia de PNG de la vista espalda seleccionada.
- **Recuperación opcional de teléfono:** una sola captura de la vista Espalda con Abductores seleccionado, sin datos personales, únicamente si se requiere evidencia visual del resaltado. No se usó teléfono en este cotejo.
