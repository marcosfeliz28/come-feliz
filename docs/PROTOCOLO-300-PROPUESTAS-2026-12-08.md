# Protocolo: 100 propuestas por modelo, 3 rondas de auditoría cruzada y decisión final (orden de Marcos, 8-dic-2026)

**Participantes:**
- **ChatGPT (Dot):** también coordina y lleva los mensajes.
- **Gemini** y **DeepSeek**.
- **Decisión final:** Claude, asesorado por un revisor independiente (Fable).

**Contexto que reciben los tres:** `docs/PAQUETE-CONSULTA-GEMINI-DEEPSEEK-2026-12-07.md` y sus anexos, más:
- `docs/SINTESIS-GEMINI-DEEPSEEK-AREAS-2026-12-07.md`;
- `docs/ESTADO-CLAUDE.md`, con las decisiones vigentes;
- el último informe de la PC, `docs/QA_ENCARGO_45.md` en `claude/pc-android-qa-20`.

Sin claves ni datos privados.

## Decisiones fijas
Se pueden señalar riesgos, pero no se proponen al revés.
- **Precios y planes aprobados:**
  - Reto Secado y Reto Aumento de 28 días: 30 USD.
  - Plan completo de 1, 2 y 3 meses: 150 / 285 / 330 USD.
  - Glúteos: 128 / 242 / 280 USD.
  - Solo rutina y Solo dieta: 70 USD cada uno.
  - Macros avanzada: 19,99 USD, con 10 fotos IA.
  - Versión completa: 29,99 USD. Rutina avanzada: 14,99 USD, cuando existan los programas.
  - Paquete de 30 fotos: 4,99 USD.
- **Reglas de los planes:**
  - Un plan activo da la versión completa sin anuncios.
  - Los planes no incluyen fotos IA.
  - Límite semanal de planes configurable.
- **Plazos y horario:**
  - Horario: L–V 9–18 y sábado 9–12 (hora de República Dominicana), domingo libre.
  - Entrega en 2 días laborables, contando los feriados.
  - Hora límite del formulario: 18:00.
- **Suplementos:**
  - Solo se muestran «Evidencia fuerte» y «Evidencia moderada», sin frases negativas.
  - Las sustancias peligrosas no se pueden marcar «Lo tomo».
- **Barra inferior:** «5 + Más» se queda igual.
- **Cobro:** solo dentro de la app (Apple/Google). Las cuentas van a nombre de Marcos Feliz.
- **Personas y lenguaje:**
  - Coaches: Marcos Feliz y Génesis Vargas, «Coach de fitness y de transformación».
  - Nada médico ni «garantizado».
- **Datos:** nunca se pierde lo que un usuario guardó o compró. RepDB nunca va en la versión de tienda.

## Fase 1: 100 propuestas por modelo (en paralelo)
Cada modelo entrega **exactamente 100** propuestas sobre **toda la app**: Hoy, Macros, Rutina, Suplementos, Progreso, Planes y retos, Chat, Central, servidor, tienda, privacidad, accesibilidad, rendimiento, contenido y textos.

Formato, una fila por propuesta:

| ID | Área | Tipo | Propuesta | Por qué | Cómo | Prioridad | Esfuerzo | Riesgo | ¿Choca con una decisión fija? |
|---|---|---|---|---|---|---|---|---|---|

- **ID:** `GPT-001…100`, `GEM-001…100` o `DS-001…100`.
- **Tipo:** mejora, cambio, eliminación o nuevo.
- **Prioridad:** alta, media o baja.
- **Esfuerzo:** S, M o L.

Reglas:
- Concretas y verificables. No valen ideas genéricas («mejorar la UX»).
- Si es una suposición sobre el código, se marca como **suposición**.
- Nada que contradiga las decisiones fijas, salvo un riesgo explicado.
- Cuántas por área: Gemini pone el peso en experiencia, diseño y venta; DeepSeek en arquitectura, seguridad, datos, rendimiento y pruebas; ChatGPT en contenido, textos, tienda, legal y operación de las coaches. Los tres cubren todas las áreas.

**Entrega:** `docs/entregas-dot/CIEN-PROPUESTAS-2026-12-08/F1-GPT.md`, `F1-GEMINI.md` y `F1-DEEPSEEK.md`, con el texto completo.

## Añadido (8-dic): la lista de Claude
Marcos pidió también las 100 propuestas de Claude: `F1-CLAUDE.md`, con IDs `CL-001…100`, en la misma carpeta. Las tres auditorías de la Fase 2 incluyen también la lista de Claude, así que cada modelo audita **300** propuestas, las de los otros dos y las de Claude. Claude no audita en las rondas; decide al final con Fable.

## Fase 2: auditoría cruzada, 3 rondas en secuencia
En cada ronda **cada modelo audita las 200 propuestas de los otros dos**.

Formato del veredicto por ID: **A FAVOR / EN CONTRA / MODIFICAR (cómo) / DUPLICADO DE <ID> / CHOCA CON DECISIÓN**, con el motivo en una línea.

- **Ronda 1:** auditoría inicial. Entrega en `R1-<MODELO>.md`.
- **Ronda 2:** cada modelo recibe las auditorías de **su** lista. Responde a cada objeción (acepta, retira o defiende) y vuelve a auditar las otras dos listas, teniendo en cuenta las respuestas. Entrega en `R2-<MODELO>.md`.
- **Ronda 3:** posición final. Cada modelo entrega:
  - su veredicto final por ID;
  - una lista **unificada y sin duplicados** con su **top 50** ordenado.
  Entrega en `R3-<MODELO>.md`.

Dot no filtra ni resume: entrega los textos completos.

## Fase 3: decisión final (Claude + Fable)
Claude cruza las 300 propuestas, las 9 auditorías y los 3 top 50. Comprueba cada propuesta contra el código y la clasifica como:
- **APROBADA**, en orden de trabajo;
- **YA EXISTE**;
- **RECHAZADA**, con el motivo;
- **NECESITA DECISIÓN DE MARCOS**.

Fable revisa la decisión de forma independiente antes de cerrarla.

**Resultado:** `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md` y el reparto inmediato del trabajo entre Claude, la PC y Dot, empezando por las APROBADAS de prioridad alta.
