# Revisión de datos del catálogo de suplementos (29 nov 2026)

Alcance: solo consistencia de datos (`src/data/supplements/batch-01..13.json`, validador `src/lib/supplements.ts`, reglas de pantalla `src/lib/supplementDisplay.ts`). No se creó contenido de salud. No se tocaron dosis, afirmaciones, precauciones ni fuentes, ni las fichas ya incluidas en `docs/PAQUETE_NUTRICIONISTA.md` (levadura roja de arroz, yohimbe, kava, DHEA, naranja amarga, whey).

## Totales

| Concepto | Resultado |
|---|---|
| Fichas revisadas | 512 (13 lotes), todas pasan el validador |
| Paridad ES/EN (usedFor, efectos secundarios, interacciones, precauciones) y campos vacíos | 0 errores |
| Texto en español dentro de campos EN / inglés en ES | 1 error (corregido) |
| Fichas sin fuente | 0 |
| Dosis presentes | 497 (todas con `source` que es una de las fuentes de la ficha); 15 fichas sin dosis |
| Fuente «Etiqueta del fabricante» | 233 fichas la citan; 42 fichas citan solo fabricante (evidencia «insuficiente», lo exige el validador) |
| Unidades de dosis ES vs EN (mg, g, mcg/µg, UI/IU) | 0 discrepancias (UI = IU, µg = mcg se consideran iguales) |
| Marcas o promesas («cura», «garantiza», «cure», «guarantee») | 0 |
| Aviso médico | Global: ver abajo |

El aviso médico lo pone la pantalla (`src/app/supplement.tsx`, componente `SuppNotice`), no cada ficha: aparece en las dos plantillas (evidencia primero y estándar), así que está siempre. Además el validador exige que cada ficha tenga en `cautions` una línea que mande consultar al médico, en ES y en EN (0 fichas fuera de regla).

## Correcciones hechas

| Ficha | Campo | Antes | Después |
|---|---|---|---|
| `creatine-ethyl-ester` (batch-11) | `cautions.en[0]` | «...ask your doctor before using el éster etílico de creatina.» (español dentro del texto EN) | «...ask your doctor before using creatine ethyl ester.» (traducción del mismo término; el ES no cambia) |

## Dudas (no se tocaron)

| Ficha(s) | Duda | Para quién |
|---|---|---|
| 162 fichas con `aka` en español y sin `akaEn` (p. ej. whey-protein, vitamin-d, vitamin-c, iron, calcium, magnesium, collagen-peptides) | La pantalla en inglés muestra esos alias en español (solo `spirulina` tiene `akaEn`). No es un error de datos de salud, es traducción pendiente de alias de búsqueda. | Dueño / traducción |
| `amla` cautions[1] | ES dice «siete días» y EN «7 days» (misma cifra, distinto formato; el validador permite números en palabras en `cautions`). | Dueño |
| `thiamine`, `riboflavin` usedFor[0] | EN dice «daily needs» y ES no dice «diarias»; es un matiz de redacción, no cambia la cifra. | Nutricionista |
| 42 fichas solo con fuente del fabricante (52 dosis tipo «etiqueta») | Sin revisión oficial; confirmar si se mantienen visibles con esa dosis. | Nutricionista |
| `pterostilbene`, `spermidine`, `pqq`, `urolithin-a`, `apigenin`, `liquid-trace-minerals` | En la dosis ES aparece «1 vez» y EN «once»/«twice»; es redacción equivalente, solo se anota. Las cantidades y unidades coinciden. | Informativo |

## Prueba de regresión

- `src/lib/__tests__/supplementConsistency.test.ts`: paridad ES/EN y campos vacíos, sin letras españolas en campos EN, fuente en toda ficha y dosis con su fuente, unidades de dosis iguales en ES y EN, y línea de «consulta a tu médico» en cada ficha.
- `src/__tests__/screens/supplementNotice.test.tsx`: renderiza las 512 fichas en ES y EN y confirma que el aviso médico aparece.
