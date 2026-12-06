# Rutina, reloj y Chequeo — matriz compacta reproducible

Fecha: 2026-12-05 UTC  
Estado: revisión privada de fuentes y expediente; sin merge, push, build, instalación ni operación del ZTE.

## Identidad y límites de la comparación

| Referencia | Qué se pudo comprobar | Uso en esta matriz |
| --- | --- | --- |
| `f0a23a6522370f687e7657c37e965c15e76e2be9` | Fuente remota accesible. `routine-run.tsx` tiene la ruta base; `ui.tsx` y `theme/index.ts` fijan padding, separaciones y blancos táctiles. No contiene el reloj ni el contador montado de la QA. | Línea base de geometría y ruta, no candidata compacta aprobada. |
| `f7e8b102b01911d5f14728ade47e1b55677dcd5b` | Expediente y revisión previa: configuración del APK sobre `a01e16ed`; en Rutina incorpora contador, reloj y técnica. El checkout exacto no está disponible en esta nube. | Contrato documental del estado QA; no se volvió a ejecutar ni a renderizar. |
| `ecbc5c3d` | `git cat-file` local no lo encuentra y la API del Git remoto responde `No commit found for SHA: ecbc5c3d`. | Candidata compacta no cotejable desde esta sesión; no se atribuye al APK. |
| ZTE / APK `f7e8b102` | Evidencia ya comunicada: Plancha 3×30 s, primera serie guardada, reloj visible `Descanso 0:31`, `+15 s`/`Saltar`, 9 toques útiles; Chequeo deshabilitado. | Único resultado físico citado. El ancho efectivo en dp y el desglose de los 9 toques no quedaron registrados, así que no se asignan a 320/360/390 dp. |

No se mezclan los textos ni flags de Chat, Chequeo o Reto 21. En particular, las cadenas `challenge.rest*` del árbol accesible pertenecen al reto y no demuestran el texto de `routine-run`.

## Matriz geométrica reproducible (texto normal, escala 1×)

Fórmulas tomadas de `f0a23a65`: `screenPadding(w) = 16` si `w < 360`, si no `20`; `Screen` usa `gap=24`; `Card` usa 20 dp de padding por lado; filas de dos columnas usan 12 dp de separación. Los anchos son nominales y no descuentan el borde fino de la tarjeta; la tarjeta objetivo pierde además aproximadamente 4 dp por su acento izquierdo.

| Ancho | Padding lateral | Contenido de pantalla | Interior nominal de Card | Columna en formulario doble | Columna Anterior/Siguiente | Densidad esperada por código |
| ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 320 dp | 16 dp | 288 dp | 248 dp (≈244 con acento) | 118 dp | 138 dp | Alta: el formulario de peso/reps y la navegación son los puntos de mayor presión; se permite crecer en alto, no cortar. |
| 360 dp | 20 dp | 320 dp | 280 dp (≈276 con acento) | 134 dp | 154 dp | Media: los pares caben con más reserva; conserva el mismo orden vertical. |
| 390 dp | 20 dp | 350 dp | 310 dp (≈306 con acento) | 149 dp | 169 dp | Media-baja: 30 dp más de contenido que a 360; no justifica cambiar jerarquía ni blancos táctiles. |

Orden estructural comprobado en la base: encabezado → objetivo → medio del ejercicio → Última vez → Hoy → Añadir serie → Anterior/Siguiente. El contrato QA añade, alrededor del objetivo y antes del registro, progreso de series, reloj activo y control de técnica. Esto aumenta la altura, pero no permite afirmar cuántos bloques quedan por encima del pliegue: la altura del medio, el sistema, la escala de texto y el checkout exacto no están disponibles.

### Blancos táctiles

| Control | Contrato comprobado | Criterio en 320/360/390 dp |
| --- | --- | --- |
| Botón normal (`Button`) | mínimo 48×52 dp (ancho×alto); en la implementación compartida `minWidth=48`, `minHeight=52` | PASS estático si el candidato reutiliza `Button`; el texto puede envolver y aumentar la altura. |
| Botón pequeño | mínimo 48×48 dp | PASS estático; no reducir para compactar. |
| Botón de icono / borrar | caja mínima 48×48 dp, más `hitSlop=4` | PASS estático; el borrado debe mantener caja completa. |
| Campo | entrada mínima de 48 dp de alto | PASS estático; a 320 el ancho doble de 118 dp requiere revisar ES/EN y escala grande. |
| Fila de serie guardada | mínimo 48 dp de alto | PASS estático. |
| `+15 s` / `Saltar` / `Skip` | el contrato QA usa los botones compartidos en fila con ajuste de línea | Deben conservar ≥48 dp y envolver como unidades completas si no caben; nunca comprimir el blanco. |

## Conteo de toques reproducible

El conteo empieza con `Hoy` estable, una rutina de prueba ya creada y el teclado cerrado. Un desplazamiento se registra como gesto, no como toque. Cada tecla numérica sí cuenta como toque.

| Tramo | Secuencia exacta | Toques esperados por código | Evidencia física |
| --- | --- | ---: | --- |
| Entrar a la misma rutina | `Entrenar/Movimiento` → (desplazar hasta `Mis rutinas`) → `Mis rutinas` → `Empezar` | 3 toques + 1 gesto de desplazamiento como máximo | No desglosado. |
| Guardar la primera Plancha de 30 s | campo `Segundos` → tecla `3` → tecla `0` → `Añadir serie` | 4 toques | El recorrido físico completo comunicado fue 9 toques útiles; no se fuerza a coincidir porque no se conservó su punto inicial/desglose. |
| Operar el reloj | `+15 s` → `Saltar/Skip` | 2 toques | Controles visibles comprobados; no se comunicó su ejecución. |
| Salir y volver | volver por la ruta normal → `Mis rutinas` → `Empezar` | Contar en la corrida; no fijar total sin la barra/ruta exacta del candidato | Pendiente físico. |
| Chequeo | volver a una pantalla con navegación → `Progreso` y leer `Series (7 días)`/`Días con actividad` | Contar en la corrida; no mezclar con Chat ni activar flags | Deshabilitado en esta QA; no probado. |

El total contractual mínimo desde `Hoy` hasta guardar `30 s` es 7 toques más el desplazamiento necesario. El dato físico de 9 permanece como observación separada, no como regresión ni como objetivo artificial.

## Textos del reloj de Rutina, separados por capa

| Estado | ES — contrato de `routine-run` revisado previamente | EN — contrato de `routine-run` revisado previamente | Evidencia física |
| --- | --- | --- | --- |
| Activo | `Descanso · mm:ss` | `Rest · mm:ss` | Se comunicó `Descanso 0:31`; no se usa esa transcripción para decidir puntuación. |
| Extender | visible `+15 s`; accesible `Añadir 15 segundos` | visible `+15 s`; accesible `Add 15 seconds` | `+15 s` visible. |
| Saltar | `Saltar` | `Skip` | `Saltar` visible. |
| Terminado | anuncio `Descanso terminado` | anuncio `Rest complete` | No probado físicamente. |

Estas son las cadenas del reloj de ejecución documentadas en la revisión exacta del APK. No se sustituyen por `Descanso: quedan {{time}}`, `Rest: {{time}} left` ni `¡A la siguiente serie!`, que en la fuente accesible pertenecen a la superficie Reto 21.

## Comprobación reproducible realizada en nube

Se ejecutó solo el cálculo determinista de geometría, sin compilar ni simular un teléfono:

```text
320 → padding 16, contenido 288, Card 248, columna doble 118, navegación 138
360 → padding 20, contenido 320, Card 280, columna doble 134, navegación 154
390 → padding 20, contenido 350, Card 310, columna doble 149, navegación 169
```

No se efectuó un render de `routine-run`: la nube no tiene el checkout `f7e8b102`/`ecbc5c3d` ni un paquete de dependencias asociado. Renderizar la preimagen `f0a23a65` como si fuera la QA ocultaría precisamente los bloques que se quieren medir. Por tanto, no hay capturas nuevas ni resultado de dispositivo.

## Intervención concreta de menor riesgo

Para la próxima candidata compacta, aplicar únicamente en `routine-run.tsx` un `contentStyle` de `Screen` que cambie el espacio vertical de 24 a 16 dp cuando `width < 360`:

```tsx
const { width } = useWindowDimensions();
const compact = width < 360;

<Screen contentStyle={compact ? { gap: spacing.lg } : undefined}>
```

Riesgo acotado: reduce 8 dp entre bloques solo a 320–359 dp y no cambia orden, textos, blancos táctiles, formulario, contador, fuente de verdad, temporizador, descanso en segundo plano, navegación, barra, Registrar ni Chequeo. No debe reescribirse el arreglo del contador.

Criterios de aceptación focales para ese cambio:

1. 320/360/390 dp, ES y EN, escala 1× y 1.3×: sin corte horizontal; botones y campos conservan 48/52 dp mínimos.
2. A 320, el reloj puede envolver los dos botones como controles completos; a 360/390 deben conservar lectura y orden.
3. Guardar y borrar una serie actualiza el contador desde la fuente persistida; el reloj activo no se reinicia ni desaparece por compactación.
4. Fondo/retorno conserva el reloj; `+15 s`, `Saltar/Skip` y el anuncio final mantienen sus textos.
5. Chequeo de siete días se valida aparte y sin habilitar/modificar flags; la compactación no toca Progreso.

Reversión: retirar únicamente el `contentStyle` condicionado si aparece corte, solapamiento o pérdida de blanco táctil. No revertir ni mezclar el arreglo funcional del contador.
