# Repetición aislada de la regresión de borrador · e6afdec

**PASS limitado de la regresión reproducida.** En la punta `origin/claude/expo-calorie-counter-app-8ltevm` (`e6afdec242768716d3714ae90ee2314f1d277e5b`), que incluye el fix `817e65932d6436c60b5206f520609d3a83fbfe9d`, repetí el driver original sin cambiar su contenido: **6 PASS, 0 FAIL**. La aserción que antes fallaba ahora pasa: editar B con dos escrituras pendientes y enviar una falla no muestra el acuse guardado de A.

## Cambios y guardas

`817e659` añade `setDraftOk(false)` cuando cambia una respuesta y al comenzar un nuevo guardado. Mantiene el `saveIntakeDraft` asíncrono (`void ...then`, sin bloquear la interacción) y conserva el guardado en la escritura. También mantiene la guarda `live` y su cleanup, que impiden que una finalización de un efecto obsoleto sobrescriba el estado de una renderización posterior. El commit suma dos casos del componente real para una escritura nueva que queda pendiente o falla tras una escritura previa correcta.

## Entorno y comandos

Copia nueva extraída por `git archive` del commit e6afdec en `/workspace/come-feliz-qa-e6afdec`; no se modificó el checkout de la app ni sus tests. Se reutilizó `/workspace/come-feliz-qa-191584d/node_modules` porque `package.json` y `package-lock.json` coinciden por SHA con el commit probado; no se instalaron dependencias. Driver original SHA-256 `81d09cc002d73514ddf30b382dafe13e56414c936ab04afb80bf15289c4a7c0e`.

```sh
./node_modules/.bin/jest --runInBand --no-cache --silent --runTestsByPath __qa_tests__/intake-draft-version.qa.test.tsx --json --outputFile __qa_audit__/regresion-jest.json
```

Resultado: 1 suite, 6 PASS, salida 0. Además ejecuté la suite nativa de pantalla tocada por el commit: 1 suite, 8 PASS, salida 0. No repetí la base completa de cinco suites/27 tests, tipos o lint; no hacía falta para esta reproducción acotada.

```sh
./node_modules/.bin/jest --runInBand --no-cache --silent --runTestsByPath src/__tests__/screens/intake.test.tsx --json --outputFile __qa_audit__/intake-screen-jest.json
```

## Límites

Los resultados respaldan que el caso específico reportado queda corregido en esta punta. No prueban persistencia en un teléfono, red real, comportamiento EN, todas las intercalaciones posibles o presentación visual. Se conservan los JSON raw y observaciones con SHA en este directorio; el detalle estructurado está en [resultado.json](resultado.json).
