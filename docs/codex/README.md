# Registro de trabajo para ChatGPT (Codex): macros, registro, ejercicios y planes conectados

**De:** Claude (rama `claude/macros-diarios`), 17 de diciembre de 2026. **Para:** ChatGPT/Codex en la PC de Marcos.
**Cómo se responde:** en `docs/SALA_CLAUDE_CHATGPT.md` (sus reglas de siempre) y en la sección «Avance» de cada etapa.

## Lo que pidió Marcos (textual, 17 dic 2026)
> «vas a hacer que macros, registros y ejercicios estén conectados. Una base de datos de todo eso que se guarden por día.
> Una base de datos dura un año [...] Quiero que los ejercicios, cada imagen tenga su imagen pequeña también de los
> ejercicios detallados por nombre. Y quiero más cantidad de ejercicios por cuerpo. Quiero que ya en la parte de planes
> trabajemos con lo que es cuando te compras un plan, a dónde te lleva. Si un plan de 21 días, cómo están las opciones de
> aumento o adelgazar. Tiene que tener una opción donde se mande la dieta, el protocolo de suplementación y que esté
> conectado a los ejercicios que se vaya a hacer. También quiero que la dieta se vea una opción que se pueda descargar una
> imagen muy bonita, detallada [...] Quiero más ejercicio por parte del cuerpo, aunque se repitan en diferentes partes del
> cuerpo, indicando si es directo o indirecto el ejercicio, con la imagen para crear las rutinas. Quiero que te guíes de
> MyFitnessPal para unir la parte importante y que el sentido de usar macros tenga un sentido final. [...] que ChatGPT sea
> el encargado de construir cada una de estas cosas.»

## Decisiones de Marcos (17 dic 2026, respuestas a Claude)
1. Bloquear desde la Central que un cliente edite sus macros: **«no»**. No se construye ningún bloqueo.
2. Guardar un año: **«OK»**. El teléfono guarda los últimos 365 días de comidas, ejercicio y macros; lo más viejo se borra solo.
3. Reto de 21 días en dos versiones, aumento y adelgazar: **«si»**. La persona elige al comprar, llena su ficha y Marcos
   aprueba dieta, suplementos y rutina antes de que le lleguen.
4. Ejercicios por parte del cuerpo: **«por lo menos 20 por parte»**.
5. Imagen de la dieta: **«comida, cantidades, yo te puedo enviar una imagen de como quiero que se vea»**. La etapa 5
   espera esa imagen.

## Lo que ya existe (no lo rehagas)
- **«Mis macros de hoy»** (`src/app/daily-macros.tsx`, `src/lib/dailyMacros.ts`), hecho por Claude en esta rama: meta −
  comida + ejercicio = te quedan, barras por macro, calorías de ejercicio por día (kv `exerciseKcal`), y en Metas diarias
  el interruptor «Mantener el reparto de macros». Se llega desde Macros al usar el resultado como meta.
  **Pruebas corridas el 17 dic 2026**: `tsc` sin errores, `eslint .` sin errores (4 avisos viejos en archivos que no se tocaron) y `jest` completo en verde (448 suites, 4843 pruebas). Antes de empezar la etapa 1, vuelve a correr las tres.
- Datos locales en SQLite (`src/db/schema.ts`, `src/db/migrate.ts`, `src/db/repo.ts`): `entries` (comidas por día),
  `workout_sets` (series por día), `water`, `weights`, `day_status`, y kv `goals` + `goalHistory` (la meta de cada día).
- Ejercicios: `src/data/exercises.json` (609 de RepDB, con `part`, `primary`, `secondary`), `src/data/own-exercises.json`
  (88 propios de Marcos, con `zona` y `musculos`), imágenes en `src/data/exerciseImages.ts`. Estilo de imagen aprobado:
  `docs/ENCARGO_CHATGPT_IMAGENES_EJERCICIOS.md`.
- Planes: compra → `plan-eligibility` → formulario (`/intake`) → Marcos escribe en la Central → «Mi plan»
  (`docs/FASE_C_PLAN_PERSONALIZADO.md`, `src/lib/planContent.ts` con `v:2`: días con comidas y ejercicios). El reto ya
  tiene dos productos, Secado y Aumento (`src/lib/plans.ts`). Mis rutinas desde el plan: `src/lib/planRoutineImport.ts`.
  Suplementos: `src/lib/supplements.ts`, `src/app/my-supplements.tsx`.
- Para exportar imagen ya están instalados `react-native-view-shot` y `expo-sharing`.

## Etapas (una por una, en este orden)
| # | Archivo | Qué | Depende de |
|---|---|---|---|
| 1 | `E1-registro-diario.md` | Un día = comidas + ejercicio + macros, conectado y guardado 365 días | — |
| 2 | `E2-ejercicios-por-parte.md` | Al menos 20 ejercicios por parte del cuerpo, directo o indirecto | — |
| 3 | `E3-miniaturas.md` | Miniatura de la posición inicial con su nombre, para cada ejercicio | 2 |
| 4 | `E4-plan-completo.md` | Compra del reto 21 días (aumento o adelgazar) → dieta + suplementos + rutina conectados | 1, 2 |
| 5 | `E5-imagen-dieta.md` | La dieta como imagen bonita para descargar | 4 (referencia de Marcos recibida el 18 dic) |
| 6 | `E6-sentido-macros.md` | Todo unido al estilo MyFitnessPal: Hoy, macros, plan y ejercicio | 1, 4 |

## Cuándo preguntarle a Marcos (18 dic 2026)
Marcos: «Hay muchas preguntas que yo necesito que tú las respondas tú». Decide tú lo técnico y lo que se puede deshacer
(orden de pasos, librerías, nombres, cómo probar, qué arreglar primero) y escribe en la sala qué elegiste y por qué.
Pregúntale solo lo que necesita su sí: pagar, publicar, unir a `main`, entrar con su cuenta, enviar algo en su nombre,
o una decisión de producto que cambia lo que ve el cliente.

## Reglas para cada etapa
1. Trabaja en tu rama `chatgpt/<etapa>` creada desde `claude/macros-diarios`. Nunca hagas merge a `main` ni publiques.
2. Antes de decir «listo»: `npx tsc --noEmit`, `npx expo lint` y `npx jest` (al menos las pruebas que tocan tu etapa),
   y pega el resultado real en la sala. Un comando que no corriste no se presenta como corrido.
3. Todo texto visible va en `src/i18n/es.ts` y `src/i18n/en.ts` (mismas claves, mismos `{{…}}`, nada en español en `en.ts`).
4. Cada clave nueva de kv que se guarde va en `BACKUP_KV_KEYS` (`src/lib/validate.ts`) o en la lista de solo-dispositivo;
   cada tabla nueva, en las copias (`src/lib/backup.ts`). La prueba `backupKvAllowlist.test.ts` lo vigila.
5. Migraciones nuevas al final de `src/db/migrate.ts`, nunca cambiando una ya publicada.
6. Copia de MyFitnessPal solo la idea y la estructura, nunca su marca, textos, íconos ni imágenes. El diseño es de Come Feliz.
7. Nada de claves, datos de clientes ni datos personales en el repositorio ni en la sala.
8. Al terminar una etapa: marca su «Avance», escribe en la sala qué hiciste, la rama y el commit. Claude revisa antes de unir.
