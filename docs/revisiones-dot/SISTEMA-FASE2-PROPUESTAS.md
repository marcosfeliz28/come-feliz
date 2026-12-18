# Fase 2 · Propuesta técnica de 36 ejercicios

Base de trabajo `3d54fa98`. El mapa de revisión usa `src/data/proposedZoneExercises.ts`. Cada ficha contiene nombre, equipo o apoyo, dos pasos, precauciones y papel de la zona en español e inglés. Son propuestas de catálogo para revisión del coach. No se asignan sesiones, carga ni dosis. No hay fotografías aprobadas de estas fichas.

## Qué se cuenta

Una relación es un ejercicio distinto asociado una vez a una zona. El trabajo directo incluye movilidad específica e isometría. El indirecto incluye tareas de coordinación y estabilización. Para optar a una plaza debe verse el gesto que implica a la zona. Alternar el lado se describe en una sola ficha. No dar de alta una variante que solo cambie encuadre, aparato o lado.

| Zona | Disponible en la base | Propuesta anterior | Nuevas directas | Nuevas indirectas | Total si se acepta todo |
|---|---:|---:|---:|---:|---:|
| Cuello | 0 | 2 | 12 | 6 | 20 |
| Tibial anterior | 1 | 7 | 2 | 10 | 20 |
| Aductores | 2 | 12 | 3 | 3 | 20 |

El umbral de 20 solo se proyecta contando ambos roles. El inventario aprobado sigue en 0, 1 y 2 respectivamente. La meta de 25 requeriría al menos cinco relaciones adicionales por zona aun aceptando todas las propuestas.

## Fichas por revisar

| Ref. | Zona | Rol | Ejercicio | ID |
|---|---|---|---|---|
| N01 | cuello | directo | Asentimiento con la cabeza apoyada | `cf-prop-asentimiento-apoyado` |
| N02 | cuello | directo | Retracción horizontal de la cabeza | `cf-prop-retraccion-horizontal` |
| N03 | cuello | directo | Flexión cervical activa | `cf-prop-flexion-cuello` |
| N04 | cuello | directo | Extensión cervical de recorrido corto | `cf-prop-extension-cuello` |
| N05 | cuello | directo | Flexión isométrica contra la palma | `cf-prop-freno-frontal` |
| N06 | cuello | directo | Extensión isométrica con las manos | `cf-prop-freno-posterior` |
| N07 | cuello | directo | Inclinación isométrica contra la palma | `cf-prop-freno-lateral` |
| N08 | cuello | directo | Rotación isométrica contra la mano | `cf-prop-freno-giro` |
| N09 | cuello | directo | Alineación de cabeza en cuadrupedia | `cf-prop-cuadrupedia-neutro` |
| N10 | cuello | directo | Movilidad del elevador de la escápula | `cf-prop-elevador-escapula` |
| N11 | cuello | directo | Autoelongación cervical al exhalar | `cf-prop-autoelongacion` |
| N12 | cuello | indirecto | Deslizamiento de brazos con cuello neutro | `cf-prop-brazos-pared` |
| N13 | cuello | directo | Despegue corto con mentón recogido | `cf-prop-despegue-menton` |
| N14 | cuello | indirecto | Giro de tronco con cabeza estable | `cf-prop-tronco-cabeza-fija` |
| N15 | cuello | indirecto | Giro corto con mirada fija | `cf-prop-mirada-fija` |
| N16 | cuello | indirecto | Cambio de mirada seguido de la cabeza | `cf-prop-ojos-primero` |
| N17 | cuello | indirecto | Trazado de una cruz con la nariz | `cf-prop-trazado-cruz` |
| N18 | cuello | indirecto | Retorno al centro con espejo | `cf-prop-centro-espejo` |
| N19 | tibial | indirecto | Inversión de tobillo con banda | `cf-prop-inversion-banda` |
| N20 | tibial | indirecto | Abecedario con el tobillo | `cf-prop-abecedario-tobillo` |
| N21 | tibial | directo | Dorsiflexión isométrica con el otro pie | `cf-prop-dorsiflexion-isometrica` |
| N22 | tibial | indirecto | Bombeo alterno de tobillos | `cf-prop-bombeo-tobillos` |
| N23 | tibial | indirecto | Inversión isométrica contra apoyo | `cf-prop-inversion-fija` |
| N24 | tibial | directo | Movilidad del empeine sentado | `cf-prop-empeine-apoyado` |
| N25 | tibial | indirecto | Balanceo entre talones y antepiés | `cf-prop-balanceo-pie` |
| N26 | tibial | indirecto | Paso sobre una toalla con apoyo | `cf-prop-paso-obstaculo` |
| N27 | tibial | indirecto | Toque de talón al frente con retorno | `cf-prop-toque-talon` |
| N28 | tibial | indirecto | Arrastre de talón con punta elevada | `cf-prop-deslizamiento-talon` |
| N29 | tibial | indirecto | Marcha con pausa y punta elevada | `cf-prop-marcha-punta-arriba` |
| N30 | tibial | indirecto | Reloj de apoyos de talón | `cf-prop-talones-reloj` |
| N31 | aductores | indirecto | Cierre de rodilla contra gravedad | `cf-prop-cierre-rodilla` |
| N32 | aductores | directo | Compresión de cojín con los tobillos | `cf-prop-presion-tobillos` |
| N33 | aductores | directo | Bisagra sentada con piernas abiertas | `cf-prop-bisagra-apertura` |
| N34 | aductores | indirecto | Pase corto con el interior del pie | `cf-prop-pase-interior` |
| N35 | aductores | indirecto | Sentadilla corta con giro y paso | `cf-prop-sentadilla-pivote` |
| N36 | aductores | directo | Paso lateral con cierre contra el suelo | `cf-prop-cierre-lateral` |

## Alcance de las fuentes y criterio técnico

- **N01–N10.** [Essex Partnership NHS](https://eput.nhs.uk/wp-content/uploads/2025/03/a4whiplash.pdf#page=2) ilustra el asentimiento, la retracción y la alineación en cuadrupedia. [Bexley MSK](https://msk-bexley.nhs.uk/conditions/neck-pain/cervical-radiculopathy) describe los distintos esfuerzos isométricos. [Cambridge University Hospitals](https://www.cuh.nhs.uk/patient-information/neck-exercises-and-advice/) describe movilidad y estiramientos. Para el prototipo se limita el recorrido y se omite la tracción manual. En N05–N08 la mano frena el intento de movimiento con esfuerzo mínimo. No añadir lastre ni presionar la garganta.
- **N11–N18.** Las tareas de [control de la posición y precisión de movimiento](https://pmc.ncbi.nlm.nih.gov/articles/PMC6994390/) y de [coordinación de ojos y cabeza](https://www.uhsussex.nhs.uk/resources/vestibular-and-cawthorn-cooksey-exercises/) son referencias conceptuales. Las adaptaciones sin dispositivos ni mediciones son propuestas propias. Validar si N11 y N12 distinguen la elongación del control al mover los brazos. Para N13, comprobar que el mentón no se proyecte al separar la cabeza del suelo. N15 exige mantener la mirada y N16 desplazarla antes de girar. No usar con dolor o mareo. Retener las variantes que no se puedan explicar y demostrar sin riesgo.
- **N19–N30.** La [descripción anatómica del tibial anterior](https://www.ncbi.nlm.nih.gov/books/NBK513304/) fundamenta su papel al elevar e invertir el pie y despejarlo durante la marcha. [AAOS](https://www.orthoinfo.org/bodypart/foot-ankle/foot-and-ankle-conditioning-program/) describe el abecedario y el trabajo de tobillo. [Dynamic Health NHS](https://www.dynamichealth.nhs.uk/help-and-advice/foot-or-ankle-pain/) detalla la inversión isométrica y [NHS](https://www.nhs.uk/live-well/exercise/how-to-warm-up-before-exercising/) los toques de talón y la marcha. Los demás usos del gesto son inferencias editoriales. N21 requiere contracción sin movimiento, N25 transferencia de peso, N26 franquear un obstáculo bajo, N28 flexión de rodilla con punta elevada sostenida y N30 precisión en varios objetivos con un único apoyo. Descartar N30 si en práctica se limita a repetir N27. No usar una toma de puntas levantadas como prueba de todas las tareas.
- **N31–N36.** [Oxford University Hospitals](https://www.ouh.nhs.uk/media/ggzlylpj/73885padductor.pdf) describe compresión y movilidad. Se estudiaron [compresión y sentadilla rotacional](https://pubmed.ncbi.nlm.nih.gov/23945760/) y [el golpeo con la cara interna del pie](https://pubmed.ncbi.nlm.nih.gov/30102108/). La técnica adaptada del prototipo no se ensayó en esos estudios. Revisar la palanca larga de N32 frente a la compresión de rodillas del CSV 14 y el apoyo sin deslizamiento de N36 frente al disco de P02. N34 es un pase rodado suave y N35 se reorienta con un paso, sin torsión sobre un pie fijo.

## Validación

PASA comprobación local de identificadores y nombres únicos ES/EN entre los candidatos de ambos módulos. Los 36 nuevos tienen dos pasos por idioma, ID de hasta 60 caracteres y un rol por zona. La suma de las relaciones de los dos módulos es 111. PASA ESLint focal y TypeScript global sin emisión.

NO PROBADO el gesto físico, su aceptación por el coach ni su ejecución con equipo. Cada aprobación exige confirmar seguridad, diferencia técnica frente al catálogo previo, claridad de las instrucciones y recursos visuales. Conservar la etiqueta de revisión y descontar del total proyectado cualquier ficha rechazada. Para esfuerzos sin desplazamiento o coordinación de ojos y cabeza, solicitar demostración secuencial antes de aprobar.
