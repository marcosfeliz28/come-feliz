# SW-15 · Mapa muscular 5 × 14 — metodología y evidencia

**Estado:** candidato editorial verificable; **no activado** en la app.  
**Fecha:** 2026-12-05.  
**Alcance:** taxonomía del mapa (6 zonas frontales + 8 posteriores). No modifica atlas, fichas, clips, navegación ni código de aplicación.

## Base reproducible

| Recurso | Referencia exacta |
|---|---|
| Handoff/matriz SW-15 de 21 zonas | commit `5eb645534833b62702775e1b4252810e8e881913` |
| Matriz ES/EN | `assets/ui/qa/handoff-dot-sw15-fase1-2026-12-04/MATRIZ-21-ZONAS-ES-EN.csv`, blob `b847dec05e6536a4e1702a2189318f1c53b49486` |
| Punta de Claude cotejada | `f0a23a6522370f687e7657c37e965c15e76e2be9` |
| Catálogo exacto de 609 ejercicios | `src/data/exercises.json`, blob `cd9f709526d116318befa0ca1d103d67ba3aa6e2` |
| Catálogo propio de 60 ejercicios | `src/data/own-exercises.json`, blob `b8f945dde536f27ce37d08f385887a6732c82dd5` |
| Implementación reportada | `3eabb114` (referencia informada; no fue resoluble como commit y no se usa como base de evidencia) |

El parche estructurado está en `SW15-MAPA-5X14-CANDIDATO.json`.

## Regla de admisión

1. Se conserva cada asociación `direct_verified` de la matriz exacta.
2. Una adición nueva solo entra si su ID existe en el catálogo de 609, tiene `category: "strength"` y el músculo de la zona aparece explícitamente en `primary[]`.
3. No cuentan `secondary[]`, el orden de ningún arreglo, palabras libres en `muscles[]`, nombres genéricos de zona ni semejanza visual.
4. No se muestran tendones ni las siete zonas sin ejercicio directo.
5. No se repite un ID dentro de una misma zona.
6. Un ejercicio puede servir a dos zonas únicamente si ambas figuran explícitamente como principales. En este candidato no fue necesario repetir ninguna de las 32 adiciones entre zonas.
7. El estiramiento de pantorrilla ya presente se conserva con `category: "stretching"`; nunca se etiqueta como fuerza.

## Conteo por zona

| Lado | Zona ES / EN | Base | Añadidos | Final |
|---|---|---:|---:|---:|
| Frente | Pectorales / Chest | 5 | 0 | 5 |
| Frente | Bíceps / Biceps | 3 | 2 | 5 |
| Frente | Oblicuos / Obliques | 3 | 2 | 5 |
| Frente | Abdomen / Abs | 4 | 1 | 5 |
| Frente | Cuádriceps / Quads | 1 | 4 | 5 |
| Frente | Sóleo / Soleus | 1 | 4 | 5 |
| Espalda | Deltoide lateral / Side delts | 1 | 4 | 5 |
| Espalda | Deltoide posterior / Rear delts | 2 | 3 | 5 |
| Espalda | Tríceps / Triceps | 3 | 2 | 5 |
| Espalda | Dorsales / Lats | 2 | 3 | 5 |
| Espalda | Glúteos / Glutes | 5 | 0 | 5 |
| Espalda | Abductores de cadera / Hip abductors | 1 | 4 | 5 |
| Espalda | Isquiotibiales / Hamstrings | 3 | 2 | 5 |
| Espalda | Pantorrillas / Calves | 4 | 1 | 5 |
| **Total** | **14 zonas** | **38** | **32** | **70** |

## 32 asociaciones propuestas

| Zona | ID canónico | ES / EN | Equipo | Evidencia principal explícita |
|---|---|---|---|---|
| Bíceps | `cable-curl` | Curl con cable / Cable Curl | cable | `biceps_brachii` |
| Bíceps | `concentration-curl` | Curl de concentración / Concentration Curl | dumbbell | `biceps_brachii` |
| Oblicuos | `cable-pallof-press` | Press Pallof en polea / Cable Pallof Press | cable | `obliques` |
| Oblicuos | `dumbbell-side-bend` | Flexión lateral con mancuerna / Dumbbell Side Bend | dumbbell | `obliques` |
| Abdomen | `hanging-leg-raise` | Elevación de piernas colgado / Hanging Leg Raise | pull-up bar | `rectus_abdominis` |
| Cuádriceps | `reverse-nordic-curl` | Curl nórdico inverso / Reverse Nordic Curl | none | `quadriceps` |
| Cuádriceps | `step-ups` | Subidas al banco / Step Ups | none | `quadriceps` |
| Cuádriceps | `front-squat` | Sentadilla frontal / Front Squat | barbell | `quadriceps` |
| Cuádriceps | `hack-squat` | Sentadilla hack / Hack Squat | hack squat | `quadriceps` |
| Sóleo | `dumbbell-calf-raise` | Elevación de talones con mancuernas / Dumbbell Calf Raise | dumbbell | `soleus` |
| Sóleo | `hack-squat-calf-raise` | Elevación de talones en hack / Hack Squat Calf Raise | hack squat | `soleus` |
| Sóleo | `heel-to-toe-walk` | Marcha en tándem / Heel-to-Toe Walk | none | `soleus` |
| Sóleo | `machine-calf-raise` | Elevación de pantorrillas en máquina / Machine Calf Raise | machine | `soleus` |
| Deltoide lateral | `cable-lateral-raise` | Elevación lateral en polea / Cable Lateral Raise | cable | `lateral_deltoid` |
| Deltoide lateral | `plate-loaded-lateral-raise` | Elevación lateral con discos / Plate-Loaded Lateral Raise | plate-loaded | `lateral_deltoid` |
| Deltoide lateral | `seated-dumbbell-lateral-raise` | Elevación lateral sentado / Seated Dumbbell Lateral Raise | dumbbell | `lateral_deltoid` |
| Deltoide lateral | `side-lying-lateral-raise` | Elevación lateral acostado / Side-Lying Lateral Raise | dumbbell | `lateral_deltoid` |
| Deltoide posterior | `band-pull-apart` | Apertura de banda / Band Pull-Apart | resistance band | `posterior_deltoid` |
| Deltoide posterior | `barbell-rear-delt-row` | Remo con barra para deltoides posterior / Barbell Rear Delt Row | barbell | `posterior_deltoid` |
| Deltoide posterior | `face-pull` | Face pull en polea / Cable Face Pull | cable | `posterior_deltoid` |
| Tríceps | `cable-tricep-kickback` | Patada de tríceps con cable / Cable Tricep Kickback | cable | `triceps_brachii` |
| Tríceps | `bench-dips` | Fondos en banco / Bench Dips | none | `triceps_brachii` |
| Dorsales | `straight-arm-pulldown` | Jalón con brazos rectos / Straight-Arm Pulldown | cable | `latissimus_dorsi` |
| Dorsales | `one-arm-lat-pulldown` | Jalón al pecho con un brazo / One-Arm Lat Pulldown | cable | `latissimus_dorsi` |
| Dorsales | `chin-ups` | Dominadas en supinación / Chin-Ups | pull-up bar | `latissimus_dorsi` |
| Abductores | `banded-clamshell` | Almeja con banda / Banded Clamshell | loop band | `gluteus_medius` |
| Abductores | `banded-fire-hydrant` | Hidrante con banda / Banded Fire Hydrant | loop band | `gluteus_medius` |
| Abductores | `banded-lateral-walk` | Caminata lateral con banda / Banded Lateral Walk | loop band | `gluteus_medius` |
| Abductores | `banded-standing-hip-abduction` | Abducción de pie con banda / Banded Standing Hip Abduction | loop band | `gluteus_medius` |
| Isquiotibiales | `ball-leg-curl` | Curl de piernas con pelota / Stability Ball Leg Curl | stability ball | `hamstrings` |
| Isquiotibiales | `nordic-hamstring-curl` | Curl nórdico de isquiotibiales / Nordic Hamstring Curl | GHD | `hamstrings` |
| Pantorrillas | `single-leg-calf-raise` | Elevación a una pierna / Single Leg Calf Raise | none | `gastrocnemius` |

## Validación automática del candidato

- 14 zonas: **PASS** (6 frente, 8 espalda).
- 70 asociaciones finales: **PASS**.
- 32 adiciones exactas: **PASS**.
- Cinco IDs por zona: **PASS**.
- Duplicados dentro de una zona: **0 — PASS**.
- Las 32 adiciones son `strength`: **PASS**.
- Las 32 adiciones tienen coincidencia explícita entre `primary[]` y la etiqueta aceptada de la zona: **PASS**.
- Única entrada de estiramiento: `estiramiento-de-pantorrilla-en-pared`, conservada como `stretching`: **PASS**.
- Cambios en atlas, fichas, clips o `src/`: **0 — PASS**.

## Límite y siguiente paso

Este paquete acredita la **taxonomía editorial** y deja los 32 huecos cubiertos sin inventar asociaciones. No acredita integración, navegación, disponibilidad de medios ni prueba en teléfono. Claude debe traducir el JSON a la implementación vigente, preservar el atlas aprobado y ejecutar pruebas de conteo, ES/EN, selección de zona y lista accesible.
