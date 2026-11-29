# Revisión de errores de carga — 29 de noviembre de 2026

Objetivo: que ninguna pantalla que carga datos (SQLite, servidor o archivos) quede en blanco, girando para siempre o diciendo «aún no hay nada» cuando la lectura falló.

## Patrón usado

- `src/lib/loadGuard.ts` (`loadKeepingData`): si la lectura falla, los datos que ya están en pantalla no se tocan y se levanta el error; si funciona, se aplican y se limpia el error.
- `ErrorNote` (`src/components/ui.tsx`) con el botón «Reintentar» (`common.retry`). Sin rediseño: es el mismo componente de Registrar y Progreso.
- Texto nuevo: una sola clave, `common.loadError`, con paridad es/en («No pudimos leer tus datos. No se cambió nada.»).
- Regla de seguridad añadida: si la pantalla permite guardar sobre lo que no pudo leer (Hábitos, Logros, Editar receta, Editar alimento, Entrevista), no se muestra un formulario o lista vacía: solo el aviso, hasta que la lectura funcione. Lo que la persona ya escribió (peso, nombre de comida, frase por voz, búsqueda, borrador de la entrevista) nunca se borra.

## Pantallas corregidas

### Hoy (diario, pestaña Registrar y Hoy)

Archivo: `src/app/(tabs)/index.tsx`, `src/app/(tabs)/log.tsx`, `src/app/(tabs)/progress.tsx`

| | |
|---|---|
| Antes | Ya usaban `loadKeepingData` y `ErrorNote` con «Reintentar». |
| Después | Sin cambio. |
| Cómo se probó | Pruebas existentes (`flujos.test.tsx`). |

### Ayuno

Archivo: `src/app/fasting.tsx`

| | |
|---|---|
| Antes | Si fallaba la lectura, `hours` se quedaba en `null` y la pantalla giraba para siempre (promesa rechazada sin capturar). |
| Después | `loadKeepingData`: con datos en pantalla los conserva y muestra `ErrorNote`; sin datos muestra solo el aviso con «Reintentar». |
| Cómo se probó | `loadErrors.test.tsx` (caso «Ayuno»): el cargador lanza, aparecen aviso y botón, se pulsa y vuelve la pantalla. |

### Revisión semanal

Archivo: `src/app/weekly-review.tsx`

| | |
|---|---|
| Antes | Spinner eterno si fallaba cualquiera de las 6 lecturas. |
| Después | Aviso con «Reintentar»; si ya había datos, se mantienen y el aviso va arriba. |
| Cómo se probó | `loadErrors.test.tsx` («Revisión semanal»). |

### Peso

Archivo: `src/app/weight.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; la lista quedaba vacía y decía «aún no hay pesos» (parecía que se habían perdido). |
| Después | `ErrorNote` en la cabecera, el estado vacío se oculta mientras hay error; lo escrito en el campo se conserva. |
| Cómo se probó | `loadErrors.test.tsx` («Peso») más prueba de que el valor tecleado (81.5) sobrevive al fallo y al reintento. |

### Medidas

Archivo: `src/app/measurements.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; mostraba «sin medidas». |
| Después | `ErrorNote` arriba, sin estado vacío engañoso; el formulario escrito se conserva. |
| Cómo se probó | `loadErrors.test.tsx` («Medidas»). |

### Constancia

Archivo: `src/app/consistency.tsx`

| | |
|---|---|
| Antes | Spinner eterno (sin `catch`). |
| Después | Aviso con «Reintentar» (a pantalla completa si no había datos; en línea si los había). |
| Cómo se probó | `loadErrors.test.tsx` («Constancia»). |

### Tu mes

Archivo: `src/app/month.tsx`

| | |
|---|---|
| Antes | El `catch` fabricaba un mes vacío: decía «0 días anotados» aunque los datos existían. |
| Después | Aviso con «Reintentar»; nunca se muestra un mes inventado. |
| Cómo se probó | `loadErrors.test.tsx` («Tu mes»), comprobando también que no aparece el estado vacío. |

### Hábitos diarios

Archivo: `src/app/habits.tsx`

| | |
|---|---|
| Antes | Si fallaba la lectura se mostraban hábitos por defecto; el siguiente guardado habría sobrescrito los reales. |
| Después | Sin lista ni campo hasta que la lectura funciona; aviso con «Reintentar». |
| Cómo se probó | `loadErrors.test.tsx`: aviso, reintento, y que no se escribe nada (`kvSet` no se llama) ni hay campo de texto. |

### Logros sin báscula

Archivo: `src/app/wins.tsx`

| | |
|---|---|
| Antes | Igual que Hábitos: `catch` devolvía `[]` y un guardado borraba los logros reales. |
| Después | Igual que Hábitos. |
| Cómo se probó | `loadErrors.test.tsx` (mismo caso doble). |

### Copiar comida

Archivo: `src/app/copy-meal.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; pantalla con solo el texto de ayuda. |
| Después | `ErrorNote` con «Reintentar»; el vacío «no hay otros días» no se muestra con error. |
| Cómo se probó | `loadErrors.test.tsx` («Copiar comida»). |

### Guardar comida

Archivo: `src/app/save-meal.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; lista vacía y botón desactivado sin explicación. |
| Después | `ErrorNote` con «Reintentar»; el nombre escrito se conserva. |
| Cómo se probó | `loadErrors.test.tsx` («Guardar comida») y prueba del nombre tecleado. |

### Comidas guardadas

Archivo: `src/app/saved-meals.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; en pantalla nada o «no tienes comidas guardadas». |
| Después | `ErrorNote` con «Reintentar»; sin falso vacío. |
| Cómo se probó | `loadErrors.test.tsx` («Comidas guardadas»). |

### Mis alimentos y recetas

Archivo: `src/app/my-foods.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; decía «aún no tienes» en las dos listas. |
| Después | `ErrorNote` en la cabecera y sin filas vacías engañosas. |
| Cómo se probó | `loadErrors.test.tsx` («Mis alimentos»). |

### Compartir mi día

Archivo: `src/app/share.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; la tarjeta salía con ceros y se podía compartir. |
| Después | `ErrorNote` con «Reintentar»; el botón Compartir queda desactivado hasta leer el día. |
| Cómo se probó | `loadErrors.test.tsx` («Compartir mi día») y prueba del botón desactivado. |

### Editar alimento propio

Archivo: `src/app/custom-food.tsx`

| | |
|---|---|
| Antes | Rechazo sin capturar; formulario vacío en modo edición (riesgo de guardar encima). |
| Después | Solo el aviso con «Reintentar»; no se muestra formulario. |
| Cómo se probó | `loadErrors.test.tsx` («Editar alimento propio»), comprobando que no hay campos. |

### Editar receta

Archivo: `src/app/recipe.tsx`

| | |
|---|---|
| Antes | Una lectura fallida (receta o borrador guardado) dejaba la pantalla sin iniciar el borrador y sin mensaje. |
| Después | Solo el aviso con «Reintentar»; el borrador guardado no se toca. |
| Cómo se probó | `loadErrors.test.tsx` («Editar receta»), comprobando que no hay campos. |

### Detalle de alimento

Archivo: `src/app/food.tsx`

| | |
|---|---|
| Antes | Un fallo se confundía con «no encontrado», sin reintento. |
| Después | `ErrorNote` con «Reintentar» solo si el alimento no se pudo leer; un fallo posterior (corazón de favoritos) no lo oculta. |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx` y `foodPortions.test.tsx` (sin SQLite, sigue mostrando las porciones). |

### Comparar

Archivo: `src/app/compare.tsx`

| | |
|---|---|
| Antes | El `.catch(() => null)` convertía el fallo en «no encontrado». |
| Después | `ErrorNote` con «Reintentar»; «no encontrado» queda solo para lo que de verdad no existe. |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx` («Comparar»). |

### Comida del día

Archivo: `src/app/meal.tsx`

| | |
|---|---|
| Antes | Spinner eterno si fallaba la lectura. |
| Después | Aviso con «Reintentar»; si había datos, aviso arriba y datos intactos (sin totales a cero). |
| Cómo se probó | `loadErrors.test.tsx` («Comida del día»). |

### Qué como ahora

Archivo: `src/app/what-to-eat.tsx`

| | |
|---|---|
| Antes | Spinner eterno si fallaba la lectura del día. |
| Después | Aviso con «Reintentar» (las ideas dependen de lo que queda por comer). |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx` («Qué como ahora»). |

### Añadir alimento / búsqueda en línea

Archivo: `src/app/add.tsx`

| | |
|---|---|
| Antes | Una lista (recientes, favoritos, míos) que fallaba se mostraba como «nada todavía». La búsqueda en línea (servidor) mostraba solo una línea de texto. |
| Después | `ErrorNote` con «Reintentar» para las listas (la lista que falló conserva lo que tenía); la búsqueda en línea usa `ErrorNote` con «Reintentar» y conserva lo escrito. |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx`: lista que falla y reintento; búsqueda en línea que falla (servidor), texto «arroz» conservado y reintento. |

### Registrar por voz

Archivo: `src/app/voice.tsx`

| | |
|---|---|
| Antes | Si fallaba la lectura de alimentos y recetas propias, no se reconocían sin avisar. |
| Después | `ErrorNote` arriba con «Reintentar»; la frase dicha se conserva. |
| Cómo se probó | `loadErrors.test.tsx` («Registrar por voz») y prueba de que la frase sobrevive. |

### Foto con IA (servidor)

Archivo: `src/app/photo.tsx`

| | |
|---|---|
| Antes | El error del servidor ya tenía «Reintentar», pero: (1) si no se podía leer el consentimiento el botón no hacía nada; (2) si fallaba el hash o la clave tras comprimir, la pantalla se quedaba en «Preparando la foto…» para siempre. |
| Después | Todos los fallos acaban en `ErrorNote`; los de preparación ofrecen «Reintentar» sin repetir la foto; el error del servidor usa `ErrorNote` (misma clave idempotente al reintentar). |
| Cómo se probó | `photoLoadError.test.tsx`: consentimiento ilegible, preparación que falla y reintento, servidor sin respuesta y reintento con la misma clave. |

### Entrevista del plan (intake, servidor)

Archivo: `src/app/intake.tsx`

| | |
|---|---|
| Antes | Si fallaba la lectura del plan o del borrador mostraba «no encontrado». |
| Después | Estado propio `failed` con `ErrorNote` y «Reintentar». La lectura del borrador que `loadIntakeDraft` traga como «sin borrador» se detecta, así que un fallo nunca deja que lo siguiente escrito pise el borrador guardado. |
| Cómo se probó | `intakeLoadError.test.tsx`: plan que falla y reintento; borrador ilegible, borrador guardado intacto y respuestas recuperadas al reintentar. |

### Retos y planes

Archivo: `src/app/plans.tsx`

| | |
|---|---|
| Antes | Si fallaba la lectura de la guía de ejemplo, su fila desaparecía sin aviso. |
| Después | `ErrorNote` con «Reintentar» bajo «Recursos». |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx` («Retos y planes»). |

### Coach: mis planes

Archivo: `src/app/(tabs)/coach.tsx`

| | |
|---|---|
| Antes | Si fallaba la lectura de los planes comprados, la sección desaparecía como si no hubiera ninguno. |
| Después | `ErrorNote` con «Reintentar». |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx` («Coach: mis planes»). |

### Guía

Archivo: `src/app/guide.tsx`

| | |
|---|---|
| Antes | `refreshTemplate()` estaba fuera del `try`: si fallaba, giraba para siempre y el aviso con «Reintentar» (que ya existía) no salía. |
| Después | `refreshTemplate()` dentro del `try`: sale el aviso de la guía con «Reintentar». |
| Cómo se probó | `loadErrorsFoodsPlans.test.tsx` («Guía»). |

### Editar rutina

Archivo: `src/app/routine-edit.tsx`

| | |
|---|---|
| Antes | Un fallo de lectura mostraba «Esta rutina ya no existe». |
| Después | `ErrorNote` con «Reintentar»; «ya no existe» solo si de verdad no está. |
| Cómo se probó | `loadErrors.test.tsx` («Editar rutina»). |

### Empezar rutina

Archivo: `src/app/routine-run.tsx`

| | |
|---|---|
| Antes | Igual (fallo = «ya no existe»); además, si fallaba la lectura de series del día, el resumen decía «0 de N». |
| Después | `ErrorNote` con «Reintentar» en ambos casos. |
| Cómo se probó | `loadErrors.test.tsx` («Empezar rutina»). |

### Fotos de progreso

Archivo: `src/app/progress-photos.tsx`

| | |
|---|---|
| Antes | Si fallaba el listado decía «aún no hay fotos» (parecía borrado). |
| Después | `ErrorNote` con «Reintentar»; sin falso vacío. |
| Cómo se probó | `loadErrors.test.tsx` («Fotos de progreso»). |

### Plan: compra (elegibilidad)

Archivo: `src/app/plan-eligibility.tsx`

| | |
|---|---|
| Antes | `getLinkedAccount()` estaba fuera del `try` de la compra. |
| Después | Dentro del `try`: el fallo se muestra con el aviso propio de compra (que ya permite volver a pulsar «Comprar»). |
| Cómo se probó | Cubierto por la revisión de tipos y lint; la compra no es una carga de datos y no se añadió prueba. |

## Pantallas revisadas sin cambio

| Pantalla | Por qué no necesita cambio |
|---|---|
| Producto de plan (`plan-product.tsx`) | No lee nada: son textos y precios de referencia del código. No hay fallo posible de carga; el siguiente paso (`plan-eligibility`) ya muestra sus errores de compra. |
| Canjear código (`redeem.tsx`) | Ya tenía `ErrorNote` con «Reintentar» para abrir la tienda; si no se puede comprobar la tienda dice «no disponible» (sin pantalla en blanco). |
| Búsqueda de suplementos (`supplements.tsx`, `supplement.tsx`) | Es síncrona sobre el catálogo incluido en la app (`supplementCatalog`); no hay lectura asíncrona ni servidor. |
| Premium, Recordatorios, Mis planes, Registros, Comparar registros, Fotos por anotar, Rutinas, Chat, Escáner | Ya tenían `ErrorNote` o estado de error con «Reintentar» (se revisó que cubren todas sus cargas). |
| Check-in, Enviar al coach, Entrenar, Ajustes | Las lecturas que fallan solo son preferencias o datos de apoyo (valores por defecto seguros) y la pantalla no queda en blanco. Entrenar guarda la elección de músculos: un fallo usa la selección por defecto. |
| Diagnóstico | Es la herramienta que prueba la base; `runDatabaseDiagnostics` ya captura sus fallos y devuelve la fila con el error. |
| Arranque (`_layout.tsx`) | Ya muestra el error de arranque con «Reintentar». |
| Metas, Perfil, Plato, Proteína, Onboarding, Privacidad, Ejercicios | Sin carga asíncrona al abrir (usan el estado ya cargado al arrancar). |

## Pruebas nuevas

- `src/__tests__/screens/loadErrors.test.tsx`: 20 pantallas con la base de datos sustituida por `jest.fn`; el cargador lanza, se comprueba el aviso y el botón «Reintentar», que no sale el estado vacío, y que al pulsar vuelve el contenido. Más pruebas de lo escrito que se conserva y de que no se ofrece un formulario que pueda sobrescribir datos.
- `src/__tests__/screens/loadErrorsFoodsPlans.test.tsx`: alimento, comparar, qué como ahora, añadir (listas y búsqueda en línea), planes, mis planes del Coach y guía.
- `src/__tests__/screens/intakeLoadError.test.tsx`: entrevista del plan (plan y borrador), con el borrador guardado intacto.
- `src/__tests__/screens/photoLoadError.test.tsx`: foto con IA (consentimiento, preparación y servidor).
- Las pruebas no están dentro de `src/app`. Se comprobó que fallan sin la corrección (se quitaron temporalmente los cambios de Peso y Tu mes).

## Verificación

`npx tsc --noEmit && npx eslint . --max-warnings=0 && npx jest` pasan.
