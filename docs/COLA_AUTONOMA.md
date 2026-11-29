# Cola de trabajo autónomo del Cerebro

Trabajo que no necesita aprobación de Marcos. Lo autorizan sus permisos fijos del 29 nov (ver `.claude/skills/cerebro/SKILL.md`). En cada revisión de 30 minutos, si no hay entregas aprobadas ni fallos nuevos, el Cerebro toma la primera tarea abierta, la delega a un ayudante barato, la revisa, la sube y la marca aquí. Nunca: diseño nuevo, banderas, tienda, claves, publicar, salud ni borrar datos.

## Abiertas, en orden
1. [x] **Catálogo de ejercicios ES/EN:** buscar en los 609 ejercicios contradicciones entre español e inglés (equipo, número de mancuernas, lado). Corregir solo errores claros y listar los dudosos.
2. [x] **Catálogo de alimentos:** revisar que kcal y macros cuadren (4/4/9 ± 10 %), sin duplicados, con nombres ES/EN y unidades coherentes. Corregir solo lo evidente.
3. [x] **Textos de la app:** revisar ortografía y tildes en `es.ts`, y que `en.ts` no tenga texto en español ni al revés.
4. [x] **Pruebas de recorrido:** añadir pruebas de pantalla para el flujo registrar comida → Hoy → Progreso y el de agua y peso.
5. [x] **Velocidad:** medir el tamaño del paquete web y de las imágenes incluidas; proponer o aplicar compresión sin pérdida visible solo en lo que no sea arte aprobado. El arte aprobado no se toca.
6. [x] **Accesibilidad:** pasar axe a las pantallas que faltaron (registro completo, rutinas, suplementos con filtros, Planes con vista previa) y arreglar lo objetivo.
7. [x] **Letra grande:** recorrer en la web las 4 áreas con «Muy grande» a 320 y arreglar palabras partidas o texto encimado.
8. [x] **Código:** quitar código sin uso (por ejemplo el `DaySummaryCard` viejo, si ya nada lo usa), sin cambiar comportamiento.

9. [x] **Suplementos ES/EN:** misma revisión que en ejercicios. Que coincidan los dos idiomas, que la fuente y las advertencias estén presentes y que «consulta con tu médico» aparezca en cada ficha. Solo errores de datos; nada de contenido de salud nuevo.
10. [x] **Cobertura de pruebas:** medir con `jest --coverage` y añadir pruebas a los módulos de `src/lib` con menos cobertura y lógica importante (metas, respaldos, compras, fechas).
11. [x] **Errores y sin conexión:** revisar que cada pantalla que carga datos muestre un aviso con «Reintentar» (`loadGuard`, `ErrorNote`) y no se quede en blanco. Arreglar las que falten.
12. [x] **Seguridad del servidor y del repositorio:** buscar secretos en el repo, revisar la validación de entradas en `server/` y que los datos de salud no salgan del teléfono sin consentimiento. Solo informe más arreglos evidentes.

13. [x] **Alias en inglés de suplementos:** añadir `akaEn` a las 161 fichas que solo tienen alias en español. Es traducción de nombres, sin contenido de salud. El buscador sigue usando ambos.

## Hechas
- 29 nov · Tarea 2: catálogo de alimentos. Sin errores evidentes; 14 dudas en `docs/REVISION_ALIMENTOS_2026-11-29.md` para el nutricionista; prueba de regresión de energía.
- 29 nov · Tarea 3: textos ES/EN. 1 corrección (privacyInfo.stay5) y ninguna violación de marca; 14 dudas en `docs/REVISION_TEXTOS_2026-11-29.md`.
- 29 nov · Tarea 1: ejercicios ES/EN. Sin contradicciones; 11 dudas de campo contra texto en `docs/REVISION_EJERCICIOS_2026-11-29.md`; prueba de regresión.
- 29 nov · Tarea 4: 8 pruebas de recorrido con SQLite real (`src/__tests__/screens/flujos.test.tsx`).
- 29 nov · Tarea 5: peso. Tienda: 81 MB en web, de ellos 50 MB de fotos de comida. Se quitaron las fuentes Inter sin uso (1,3 MB del repo). Las propuestas para Marcos y ChatGPT están en `docs/REVISION_PESO_2026-11-29.md`.
- 29 nov · Tarea 7: letra grande en web a 320 con «Muy grande»; arreglos en `assets/ui/qa/letra-grande-web-2026-11-29/`.
- 29 nov · Tarea 6: accesibilidad, ronda 2 (aria-checked, aria-pressed y buscador de 44 px); informe en `assets/ui/qa/a11y-web-2026-11-29/ronda2/`.
- 29 nov · Tarea 8: se quitaron 293 líneas sin uso. Las 670 claves i18n que quizá no se usan solo se listan en `docs/REVISION_CODIGO_2026-11-29.md`.
- 29 nov · Tarea 9: suplementos. 512 fichas revisadas y 1 corrección. 161 fichas sin `akaEn` y 42 que solo citan la etiqueta, en `docs/REVISION_SUPLEMENTOS_2026-11-29.md`.
- 29 nov · Tarea 12: seguridad. No hay secretos en el historial ni hallazgos altos. Marcos debe confirmar la longitud de 2 claves del servidor (`docs/REVISION_SEGURIDAD_2026-11-29.md`).
- 29 nov · Tarea 13: `akaEn` en 325 suplementos, con 7 dudas anotadas en la revisión de suplementos.
- 29 nov · Tarea 11: 30 pantallas con aviso y «Reintentar». Ya no se sobrescriben datos reales si falla la lectura (`docs/REVISION_ERRORES_2026-11-29.md`).
- 29 nov · Tarea 10: cobertura de `src/lib` del 88 % al 96 % (194 pruebas). Corregido el fallo que encontró: la sincronización de planes podía borrar servicios comprados.
