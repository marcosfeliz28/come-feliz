# Claude PC · 21-dic-2026 · Central, aislamiento por cuenta y registro

Base `claude/correcciones-c51` en `7d44ebeded7204f63aa72dc8b7c1e4afe4d87d6a`. Arreglo en `claude/pc-registro`, `f1e2935415f3c04028c0d874640b2c3bb445a3d7`.
Todo con datos sintéticos y servidor local. Nada publicado, desplegado, activado ni gastado.

## 1. Estado por tarea

| Tarea | Estado | Evidencia |
|---|---|---|
| Clon limpio, `npx tsc --noEmit` app / servidor / Central | PASA, 0 errores | Windows 11 y Ubuntu 24.04, Node 24 |
| Jest completo, `f1e29354`, Ubuntu | PASA, 4963 pasan, 13 omitidas, 0 fallan (465 suites) | incluye 3 pruebas nuevas |
| Jest completo, `7d44ebed`, Windows | FALLA 1 de 4960, solo por Windows | `androidFontWeights.test.ts:72` corta la ruta con `/` y `expo-font` devuelve `\`. En Ubuntu pasa. No se editó |
| Cifra esperada 4966 | Cuadra | 4960 más las 6 de `dotPhotoApply.test.ts`, que se omiten sin ImageMagick |
| Vitest del servidor, Ubuntu | PASA, 1162 de 1162 | en Windows y con carga, 2 casos lentos pasaron el límite de 5 s |
| Central real en Electron 45 (sin empaquetar) | PASA, 33 comprobaciones | `docs/qa-central-2026-12-21/` |
| Cambio de cuenta con Mi plan cargando | FALLA en `7d44ebed`, PASA en `f1e29354` | `myPlanAccountSwitch.test.tsx` |
| Central empaquetada (.exe), aviso push real, teléfono físico, servidor real | NO PROBADO | |

## 2. Borrador, plan entregado y propietario

- **Borrador:** se queda en la Central, cifrado por Windows. El teléfono no recibe nada. Al reabrir conserva los macros, incluido lo escrito justo antes de cerrar. Se borra al entregar.
- **Entregado sin empezar:** el teléfono abre el plan y su PDF, pero la meta no cambia.
- **Activo:** ahí sí fija la meta. Sin macros, el cliente conserva la suya.
- **Rechazos:** solo 2 campos, «12e», 300 y 8001 kcal. No se entrega nada y lo escrito se conserva. Los límites exactos (800, 500, 1000, 400) entran.
- **Plan antiguo con macros inválidos:** abre, avisa y exige valores válidos en la versión nueva.
- **Propietario:** Beto y Carla no ven ni heredan el plan, el borrador ni la meta de Ana. El servidor solo guarda el plan cifrado.

**Error encontrado y corregido.** Si la cuenta vinculada cambiaba mientras el servidor respondía, `src/app/my-plan.tsx` aplicaba el plan de la cuenta anterior a la nueva y lo guardaba con el dueño nuevo, así que volvía en cada arranque. El arreglo de `8a030268` cubría la lectura del arranque, no esta. Ahora la pantalla recuerda para qué cuenta pidió los planes y descarta los que llegan tarde. Con el código anterior fallan 2 de las 3 pruebas nuevas; con el arreglo pasan las 3.

**Simulado en la prueba de la Central:** diálogos de Windows, confirmación, aviso push e inicio del servicio. La parte del teléfono usó las funciones reales de la app, no un teléfono.

## 3. Encargo 87 (p221, p252): ya no hace falta como encargo

| Punto | Estado | Evidencia de Dot en `chatgpt/visual` |
|---|---|---|
| 1. Congelación | Aceptada en lo sustancial en el dictamen 86b. Los fotogramas en la ventana de 1,5 a 2 s siguen NO PROBADO | `docs/ENCARGO_PC.md`, dictamen 86b |
| 2. Tocar tras desplazar | 0/10 inmediato, 6/6 con pausa. Decisión del 16-dic: no se cambia | p110 |
| 3. Tiempos separados | NO PROBADO | |
| 4. Llave cambiada real | PASA | `2026-12-15-PRUEBAS-C53.md` |
| 5. Conteos C46 a C51 | PASA | `2026-12-15-PRUEBAS-C53.md` |
| 6. Corregir la fila 86b del seguimiento | NO COMPROBADO | |
| 7. 10 avisos sin 401 | PASA 3/3 | `2026-12-15-PRUEBAS-C52.md` |
| «Diferencia» con letra grande | PASA 12/12 | `2026-12-15-PRUEBAS-C53.md` |

## 4. Cambios al registro (aplicados el 21-dic con el sí de Marcos)

p259: Marcos confirmó el 21-dic que la cuenta es personal; `docs/PENDIENTES.md` estaba bien y se corrigieron p259, p309, p316 y p327.

Sin aplicar: los números que no existen y los dos puntos nuevos.

| Punto | Ahora dice | Propuesta |
|---|---|---|
| p221, p252 | En espera, falta el encargo 87 | `listo`. Ver la tabla anterior |
| p042 | Falta integrar C53 en la principal | `listo`. `0008ee89` y `c59b17eb` ya están en `main` |
| p323 | Miniaturas sin fusionar; título bajo la barra de estado | Corregir etapa: `74bbab47`, `52e41733` y el arreglo del título (`423f8342`) ya están en `main` |
| p322 | La Central aún no envía macros | Sí los envía desde `b325b5ec`. Electron PASA el 21-dic. Falta teléfono y servidor real |
| p330 | Quedan 2 pendientes menores | Corregidos en `7d44ebed`. Queda el respaldo por OFFSET y la prueba física |
| p307, p258 | Falta comprobar el respaldo R2 del 17-dic | Comprobado en solo lectura: hay un archivo diario del 13 al 20-dic. NO PROBADO restaurarlo; pesan unos 250 bytes, lo normal solo si la base está casi vacía |
| p318 | Recomienda añadir 3 tablas | `b551966f` añade `coach_messages` y deja fuera los dos de archivos, con motivo. Sigue sin desplegar |
| p219, p240 | A cargo de Claude PC | Pasar a ChatGPT: p331 ya le dio esas imágenes. Así nadie las repite |
| p009, p010 | 17 y 18 videos según el punto | Unificar la cifra. La lista tiene 19 |
| p259 | Cuenta de empresa | `docs/PENDIENTES.md` todavía dice «personal». Corregir el documento si Marcos confirma |
| p243, p257, p260 a p299 | No existen | 42 números sin usar o borrados. No hay copia para saberlo. No se inventan |

Puntos nuevos propuestos: el resumen de la Central no dice cuántos clientes quedaron excluidos en la revisión (hallazgo de Dot en C53); y `androidFontWeights.test.ts` falla en Windows por la barra de la ruta.

## 5. Clonar en Windows

Hace falta `core.longpaths true` (hay rutas de 319 caracteres) y `core.autocrlf false`. Con saltos CRLF falla además `dotPhotos.test.ts`.

## 6. Qué puede tomar ChatGPT sin chocar

- Prueba física de `f1e29354`: cambiar de cuenta con Mi plan abierto y red lenta. Nadie más la tiene.
- Imágenes de p331, incluidas N24, N34 y las de p219 y p240.
- TalkBack con gestos humanos (p314, p315).

Claude PC conserva la Central en Electron, `src/app/my-plan.tsx` y el registro. La sesión principal decide si integra `f1e29354`.
