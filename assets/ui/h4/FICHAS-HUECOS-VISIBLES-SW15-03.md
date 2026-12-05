# H4 / SW-15 — Lote 03: huecos directos en zonas visibles

Fecha: 2026-12-05  
Estado: **candidatos editoriales; no activos y sin medios generados**  
Alcance: cuádriceps, deltoide lateral y abductores de cadera.

## Fuente de verdad y límites

- Matriz exacta: `assets/ui/qa/handoff-dot-sw15-fase1-2026-12-04/MATRIZ-21-ZONAS-ES-EN.csv`
- Handoff: `5eb645534833b62702775e1b4252810e8e881913`
- Blob del CSV: `b847dec05e6536a4e1702a2189318f1c53b49486`
- Referencia de implementación revisada: `3eabb114`.
- El catálogo canónico de 60 ejercicios **no se usa como evidencia final** en este lote.
- El lote 02 permanece como exploración de zonas inactivas; no modifica el atlas ni sus conteos.
- No se generan imágenes o videos, no se activa ninguna zona y no se cambia la app.

La matriz SW-15 conserva **32 huecos** para alcanzar cinco movimientos directos en cada zona visible. Estas tres fichas solo producen una proyección editorial: **29 huecos si y únicamente si las tres pasan validación técnica y de ID**. Hasta entonces, el valor oficial sigue siendo 32.

## Cruce de IDs

| Zona visible | Directo verificado en SW-15 | Candidatos de la matriz que no se cuentan | ID editorial nuevo | Resultado del cruce | Estado |
|---|---|---|---|---|---|
| Cuádriceps | `extension-de-rodilla` | `squat`, `sentadilla-goblet`, `sentadilla-con-barra`, `prensa-de-piernas`, `zancada-hacia-atras` | `nordico-inverso` | No coincide con directos ni con candidatos compuestos | Revisión técnica |
| Deltoide lateral | `elevacion-lateral-con-mancuernas` | `press-de-hombros-con-mancuernas` | `elevacion-lateral-en-maquina` | Mecánica selectorizada distinta; no repite la ficha anterior de polea | Revisión técnica |
| Abductores | `abduccion-en-maquina` | `paso-lateral-en-semisentadilla` | `abduccion-de-cadera-de-pie-con-banda` | Aislamiento unilateral de pie; no repite máquina, paso lateral ni ficha acostada | Revisión técnica |

Los IDs nuevos son propuestas de nomenclatura. Antes de activarlos hay que comprobar que no colisionen con IDs vigentes o alias del catálogo de implementación.

---

## 1. Nórdico inverso / Reverse Nordic curl

- **ID propuesto:** `nordico-inverso`
- **Zona candidata:** Cuádriceps / Quadriceps
- **Equipo:** esterilla; peso corporal.
- **Tipo:** fuerza excéntrica de extensores de rodilla.
- **Por qué es directo:** un estudio de 2024 describe el Reverse Nordic Curl como ejercicio de campo viable para trabajo excéntrico del cuádriceps y midió recto femoral, vasto medial y vasto lateral. No se afirma que sea superior a las sentadillas; el propio estudio no encontró superioridad.
- **Diferenciación:** no es `extension-de-rodilla` ni una reasignación de los cinco compuestos señalados por la matriz.

### Fases editoriales

1. **Inicio:** arrodillado, rodillas apoyadas y tronco–cadera alineados; abdomen firme.
2. **Descenso:** inclinar el cuerpo hacia atrás desde las rodillas, manteniendo la línea hombros–cadera–rodillas sin sentarse sobre los talones.
3. **Retorno:** volver de forma controlada sin perder la alineación.

### Criterio de aceptación técnica

- Se ve la alineación hombro–cadera–rodilla durante toda la repetición.
- El movimiento ocurre principalmente mediante flexión/extensión de rodilla, no por flexión de cadera.
- La amplitud se limita a la que permita control; la ficha no prescribe carga, series ni uso clínico.
- Requiere revisión de entrenador antes de entrar al conteo directo.

### Medios exactos que faltan

- `nordico-inverso-inicio.webp`
- `nordico-inverso-fin.webp`
- `nordico-inverso.mp4`

Vista lateral completa; cuerpo entero, rodillas y apoyo visibles. No producir hasta validar el ID y la técnica.

### Evidencia

- [Pereira et al., Journal of Sport Rehabilitation (2024), PMID 39214520](https://pubmed.ncbi.nlm.nih.gov/39214520/)

---

## 2. Elevación lateral en máquina / Machine lateral shoulder raise

- **ID propuesto:** `elevacion-lateral-en-maquina`
- **Zona candidata:** Deltoide lateral / Lateral deltoid
- **Equipo:** máquina selectorizada de elevación lateral.
- **Tipo:** abducción de hombro con trayectoria guiada.
- **Por qué es candidato directo:** ACE clasifica el movimiento como “Lateral Shoulder Raise”, dirigido a hombros, y describe elevar los brazos superiores presionando los codos contra las almohadillas. La biblioteca de ACE separa explícitamente los deltoides anterior y medial dentro de hombros.
- **Diferenciación:** no repite `elevacion-lateral-con-mancuernas`; tampoco repite `elevacion-lateral-unilateral-en-polea` del lote 01. No se usa ningún press como aislamiento.

### Fases editoriales

1. **Inicio:** sentado frente a la máquina, pies firmes, codos flexionados cerca de 90° y almohadillas justo por encima de los codos.
2. **Elevación:** presionar hacia fuera con los codos y elevar los brazos superiores, sin encoger los hombros.
3. **Retorno:** bajar lentamente hasta el inicio manteniendo el tronco apoyado.

### Criterio de aceptación técnica

- Codos y almohadillas permanecen alineados.
- No hay impulso de tronco ni elevación dominante de hombros hacia las orejas.
- La trayectoria se reconoce como abducción lateral guiada.
- La etiqueta “deltoide lateral” requiere confirmación final del revisor técnico antes de sumar el movimiento.

### Medios exactos que faltan

- `elevacion-lateral-en-maquina-inicio.webp`
- `elevacion-lateral-en-maquina-fin.webp`
- `elevacion-lateral-en-maquina.mp4`

Vista frontal o tres cuartos, mostrando asiento, codos, almohadillas y trayectoria. No producir hasta validar máquina e ID.

### Evidencia

- [ACE Exercise Library — Lateral Shoulder Raise](https://www.acefitness.org/resources/everyone/exercise-library/295/lateral-shoulder-raise/)
- [Larsen et al., Frontiers in Physiology (2025): elevaciones laterales y deltoide lateral](https://pubmed.ncbi.nlm.nih.gov/40692697/)

---

## 3. Abducción de cadera de pie con banda / Standing band hip abduction

- **ID propuesto:** `abduccion-de-cadera-de-pie-con-banda`
- **Zona candidata:** Abductores de cadera / Hip abductors
- **Equipo:** minibanda o banda cerrada por encima de los tobillos; apoyo estable opcional.
- **Tipo:** abducción unilateral resistida de cadera.
- **Por qué es directo:** ACE clasifica la abducción de cadera de pie para glúteos/caderas y reconoce bandas/cables como equipo; su propia taxonomía identifica glúteo medio y menor como abductores. La variante seleccionada usa banda para distinguirse de la máquina ya activa.
- **Diferenciación:** no repite `abduccion-en-maquina`, `paso-lateral-en-semisentadilla` ni la ficha previa de abducción acostada.

### Fases editoriales

1. **Inicio:** de pie, pelvis nivelada, pies al ancho de caderas y banda tensa; apoyo ligero si hace falta.
2. **Separación:** llevar una pierna lateralmente con control, dedos orientados al frente y tronco estable.
3. **Retorno:** regresar sin dejar que la banda arrastre la pierna ni inclinar el torso.

### Criterio de aceptación técnica

- Pelvis y tronco permanecen estables; no se compensa inclinándose.
- La pierna se desplaza lateralmente, no hacia atrás ni en rotación externa visible.
- Se muestra la banda y su colocación exacta.
- La clasificación final como directo queda sujeta a revisión técnica del gesto y del medio.

### Medios exactos que faltan

- `abduccion-de-cadera-de-pie-con-banda-inicio.webp`
- `abduccion-de-cadera-de-pie-con-banda-fin.webp`
- `abduccion-de-cadera-de-pie-con-banda.mp4`

Vista frontal completa para comprobar pelvis, rodillas, pies y banda. No producir hasta validar el ID.

### Evidencia

- [ACE Exercise Library — Standing Hip Abduction](https://www.acefitness.org/resources/everyone/exercise-library/155/standing-hip-abduction/)
- [PureGym — Standing Hip Abduction](https://www.puregym.com/exercises/legs/inner-outer-thigh/standing-hip-abduction/)

---

## Decisión requerida antes de activar

Para cada ficha:

1. Resolver el ID canónico y sus alias en el catálogo de implementación.
2. Confirmar por un revisor técnico que el músculo indicado es objetivo principal, no mero sinergista.
3. Validar equipo, trayectoria y fase inicial/final.
4. Solo entonces encargar y revisar los dos fotogramas y el video exacto.
5. Tras validar los tres movimientos, actualizar la matriz de 32 a 29 huecos; no antes.

## Resultado del lote

- 3 candidatos editoriales nuevos y distintos.
- 0 movimientos activados.
- 0 cambios al atlas o al catálogo.
- 0 archivos audiovisuales generados.
- 32 huecos oficiales conservados; reducción potencial de 3 pendiente de validación.
