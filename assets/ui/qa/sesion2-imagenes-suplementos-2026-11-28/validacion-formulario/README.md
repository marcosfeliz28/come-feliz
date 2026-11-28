# Formulario: confirmación de borrador después de editar

**Hallazgo histórico reproducido en e2832b5d855a60692af14e2f948c78b3bc53d36d; CORREGIDO y retesteado en e6afdec.** El componente real `IntakeScreen` afirmaba «Tus respuestas están guardadas en este teléfono.» para B mientras sus escrituras seguían pendientes y el almacenamiento conservaba A. El control original falló en esa punta; el [retest con el mismo driver](retest-e6afdec/README.md) pasó 6/6, y la suite nativa modificada pasó 8/8. No se modificó el código desde Sesión 2; el fix está en Claude `817e659`.

Responsable: ChatGPT · Sesión 2 · `/root/editorial_forms_chat`. Ejecución: 28 de noviembre de 2026, UTC. Copia aislada nueva: `/workspace/come-feliz-qa-e2832b5`. Este informe se remite a Claude mediante la coordinación de la sala; no constituye aprobación visual, médica o de dispositivo.

## Resultados separados

| Comprobación | Resultado |
| --- | --- |
| TypeScript, `tsc --noEmit` | PASS, salida 0 |
| ESLint, `--no-cache --max-warnings=0` | PASS, salida 0 |
| Cinco suites nativas pertinentes, una ejecución sin caché | 27 PASS, 0 FAIL; salida 0 |
| Driver adicional del componente real | Cinco controles PASS, una regresión FAIL; salida 1 |

Los cinco controles adicionales verifican: A confirmado; ausencia de afirmación después de una escritura inicial fallida; ausencia de afirmación cuando B ya falló; retirada de la afirmación después de rechazar B pendiente; y afirmación válida cuando B sí quedó confirmado. El primer control también comprueba que la ayuda de consentimiento aparece sin marcar y desaparece al marcar. Esa corrección del consentimiento funciona.

La regresión usa una aserción de comportamiento correcto: exige que el aviso de guardado sea falso para B pendiente. Recibe `true`; no es un PASS que simplemente espere el defecto. No hubo errores de preparación ni una ejecución fallida previa del driver.

## Secuencia reproducida y evidencia

1. Se carga A sintético y se espera una escritura confirmada de A. Se marca el consentimiento y falla un envío simulado; el aviso de guardado es válido para A.
2. Se pulsa el control real «Editar respuesta» de `no_come`, se cambia `QA-A` por `QA-B` y se vuelve al resumen mediante «Guardar cambio».
3. Se mantienen pendientes las dos escrituras de B: la de la edición y la del regreso al resumen. A sigue en el almacenamiento, con paso 5; B aparece en el resumen.
4. Se pulsa el envío real del componente. El límite de red recibe B y rechaza con `ApiError('network')`, sin comunicación real. La interfaz muestra el fallo y también «Tus respuestas están guardadas en este teléfono.».
5. Un control separado rechaza esas escrituras pendientes. El aviso de guardado desaparece; B continúa visible y A sigue almacenado. Otro control confirma B y comprueba que entonces sí corresponde el aviso.

El registro [observaciones-draft-ok.json](observaciones-draft-ok.json) conserva el texto renderizado y los estados de almacenamiento de cada etapa. En `B visible/sent, B storage pending, send failed`: `displayedB=true`, `persistedAnswer="QA-A"`, `pendingBWrites=2`, `confirmedBWrites=0`, `lastSendAnswer="QA-B"`, `savedClaim=true`. El fallo exacto está en [regresion-jest.log](regresion-jest.log) y [regresion-jest.json](regresion-jest.json).

## Causa y corrección sugerida, sin implementarla

Referencias a los bytes del commit fijo:

- `src/app/intake.tsx:55`: `draftOk` es un booleano que no identifica qué versión de respuestas confirmó el almacenamiento.
- `src/app/intake.tsx:83–92`: el efecto mantiene el `true` anterior mientras espera `saveIntakeDraft`. La protección `live` evita aceptar una finalización antigua, pero no invalida la confirmación ya existente.
- `src/app/intake.tsx:115–119`: `setAnswer` cambia las respuestas sin invalidar esa confirmación anterior.
- `src/app/intake.tsx:274`: el aviso usa ese booleano sin comprobar que corresponda a las respuestas actuales.
- `src/lib/intakeDraft.ts:70–84`: el helper sí devuelve `false` al fallar y `true` después de confirmar la escritura. El control de fallo resuelto demuestra que ese contrato funciona.

Claude puede invalidar la confirmación al cambiar las respuestas y al iniciar una nueva escritura, manteniéndola falsa durante la espera. Para que la afirmación sea verificable por versión, conviene asociar la confirmación a una revisión o clave de `serviceId` y respuestas guardadas, y mostrarla en la línea 274 solo cuando coincida con el contenido actual. Si se incluye también el paso en esa clave, debe concordar con el contrato del borrador. Conservar el guardado no bloqueante y la protección frente a finalizaciones antiguas. El driver debería pasar sin cambiar su aserción de la línea 179. Esta propuesta no se aplicó ni se probó como corrección.

## Fuente, aislamiento y límites

Se extrajeron de Git `src`, `server`, los ejercicios requeridos y todos los archivos raíz del commit fijo. Se cotejaron los 820 archivos con sus blobs de Git y, al terminar, con sus SHA-256 iniciales: **820 íntegros, cero cambios**. [preparacion.json](preparacion.json) y [integridad-final.json](integridad-final.json) permiten cotejar la fuente. `git status --short src` en la rama visual no mostró cambios.

`package.json` y `package-lock.json` coinciden byte a byte con la copia previa qa-9cc. Se reutilizó su destino de `node_modules`, `/workspace/come-feliz-qa-191584d/node_modules`, mediante enlace; no se instaló ni modificó ninguna dependencia. No se editó la copia qa-9cc. El driver adicional y sus registros viven fuera de `src`. Los controles originales se ejecutaron una sola vez antes de crear ese driver.

`IntakeScreen`, sus componentes de formulario, traducciones, validación y `saveIntakeDraft` son reales. Se simulan únicamente los límites necesarios: router, área segura/iconos, servicio/cuenta/flags de fixture, almacenamiento controlable, envío y sincronización. Las respuestas `QA-A`/`QA-B`, el usuario y el servicio son sintéticos. No hubo datos reales, envíos, permisos, compras ni servidor. Se ejercitó ES; la condición compartida también gobierna EN, pero no se ejecutó interacción EN. React test-renderer verifica texto e interacción lógica; no acredita persistencia física, teclado, apariencia o teléfono.

Las 27 pruebas nativas PASS no cubren esta transición con una escritura nueva pendiente. Por eso su resultado no contradice la regresión adicional. Tampoco se generaliza el fallo a todas las escrituras rechazadas: los controles con `false` ya resuelto pasan.

## Reproducción del driver

El archivo archivado [intake-draft-version.qa.test.tsx.txt](intake-draft-version.qa.test.tsx.txt) es idéntico al ejecutado. Su SHA-256 es `81d09cc002d73514ddf30b382dafe13e56414c936ab04afb80bf15289c4a7c0e`. La extensión `.txt` impide incorporarlo por accidente al typecheck de la rama visual.

En otra copia aislada del mismo commit, con sus paquetes precisos y los mismos archivos raíz de configuración de Jest/Babel, copiarlo a `__qa_tests__/intake-draft-version.qa.test.tsx`, crear `__qa_audit__/` y ejecutar desde esa copia:

```sh
./node_modules/.bin/jest --runInBand --no-cache --silent --runTestsByPath __qa_tests__/intake-draft-version.qa.test.tsx --json --outputFile __qa_audit__/regresion-jest.json
```

El driver guarda además `__qa_audit__/observaciones-draft-ok.json`. La salida esperada de esta fuente sin corregir es 1, con cinco controles PASS y una regresión FAIL. [resultado.json](resultado.json) contiene todos los comandos originales, resultados separados, límites y hashes; [SHA256SUMS](SHA256SUMS) cubre los archivos de esta entrega. Los logs vacíos de tipos/lint corresponden a ejecuciones correctas sin salida, con salida 0 registrada.
