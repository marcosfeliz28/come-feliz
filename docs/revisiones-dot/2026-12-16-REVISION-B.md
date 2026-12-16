# Revisión B · Come Feliz · 16-dic-2026

Encargo [9cfaa8ee](https://github.com/marcosfeliz28/come-feliz/blob/9cfaa8ee/docs/ENCARGO-CHATGPT-REVISION-2026-12-16b.md), blob e23ac2592ca72f94bf409b7d7822b30d240c4eab. [Evidencias y sumas SHA-256](revision-b/SHA256SUMS.txt). Sin publicación, despliegue, edición de la app, envío de mensajes ni gasto. Los costos son cotizaciones para el 18-dic, sujetas a confirmación.

## 1. Web · Lista para que Obra revise y publique

**PASA la revisión del texto y la matriz local.** Entregar juntos [index.html ES](revision-b/index.html) como `web/index.html` y [en.html EN](revision-b/en.html) como `web/en/index.html`. Mantener los demás archivos de WC8.1. El empaquetador existente toma el segundo archivo y lo copia como en.html. Ninguno de los dos candidatos está publicado.

| Archivo | SHA-256 del HTML final |
|---|---|
| ES | `2bbf7f2dd072722b7698a8e95f86e159a40fb720f4bfbd7ffb33a7dd88214380` |
| EN | `db7f3047af82e6ade708bd15c7a0c1105aa5927291a2bf8d7fa775adf7cb46e3` |

### Alcance y diferencias frente a WC8.1

Revisé [la propuesta indicada](qa-c54/source/index.html), blob 96964b12f61f7d4ac55feeacae99e64f82752f60. Su diseño y navegación son anteriores a WC8.1. Conservé la portada de [6adcb7a4](https://github.com/marcosfeliz28/come-feliz/tree/6adcb7a48afb62b3e97af391bb9c0e4b456413aa/web), cuyo index.html coincide con ambas portadas descargadas en la ronda anterior. Comparación exacta [ES](revision-b/es.diff) y [EN](revision-b/en.diff).

1. En Plan con coach y Plan glúteos, los dos idiomas enumeran protocolo de suplementación, rutina personalizada y plan de alimentación personalizado. En el segundo, el enfoque en glúteos corresponde a la rutina. Se mantienen las credenciales de Marcos Feliz, Coach de fitness y de transformación, y la aclaración de que no es médico ni nutricionista.
2. Solo rutina incluye la rutina. Guía de alimentación incluye el plan personalizado de orientación general, sin carácter clínico. Se eliminó una frase duplicada. Sin dosis, ingredientes, beneficios, garantías, resultados, precios ni números nuevos en los textos de servicios.
3. Se consulta disponibilidad, sin ofrecer compra o acceso inmediato. El reto de 21 días invita a consultar el contenido y la fecha. Se retiró la afirmación de que el usuario encontraría todo ya disponible en la app. No se extrapola la regla del grupo de WhatsApp del reto de 28 días.
4. Los doce enlaces ES/EN conservan literalmente destino, número y texto de consulta. Se quitó la apertura en pestaña nueva y se explicó la alternativa por correo. El enlace directo funciona sin JavaScript. Se reforzó el foco con doble borde crema y bosque, modo de contraste forzado y mínimos de 48 px. Se usan las variables existentes de la lámina.

### Evidencia de coherencia

- [Catálogo de la app](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/lib/serviceCatalog.ts#L16-L22), líneas 16–22 y 103 en adelante, y [condiciones de venta](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/lib/plansSelling.ts#L11). El catálogo distingue las familias. Los tres componentes del servicio proceden de la instrucción expresa de Marcos. El catálogo por sí solo no acredita entrega ni habilitación comercial.
- [Huellas de copias legales y bases](revision-b/referencias.txt) obtenidas en la verificación anterior, sin consultar de nuevo el servidor. /support 90–92 confirma el medio de contacto. /privacy 118 y 123–128 trata cuenta, chat y seguimiento. /terms 92, 99 y 115–116 distingue información y atención clínica, condiciona disponibilidad y separa compra y comunicación. Ningún botón de consulta procesa pagos ni solicita datos clínicos.

### Prueba reproducible

1. Servir las dos páginas con sus recursos de WC8.1 en / y /en. Abrir en Chrome a 320, 390 y 1440 px con y sin JavaScript, en ambos idiomas. [Matriz](revision-b/matriz.json) y capturas de la carpeta, con sufijo 0 sin JS y 1 con JS. **PASA 12/12** en Chrome 159, altura 880. Cinco servicios, seis enlaces WhatsApp visibles por idioma, cero elementos del idioma contrario visibles, cero desbordamiento horizontal, cero errores de página y ningún botón, CTA, selector de idioma o summary visible por debajo de 48 × 48 px.
2. Recorrer con Tab idioma, menú cuando aparece y Ver planes. Todos muestran contorno sólido de 3 px. Activar Ver planes y comprobar #planes. [320](revision-b/foco-320.png) · [390](revision-b/foco-390.png) · [1440](revision-b/foco-1440.png). **PASA** contraste AA de los pares de texto de servicios y controles en reposo, calculado por luminancia relativa. Crema/bosque 15,50:1, texto secundario/bosque 10,04:1, bosque/terracota 5,46:1 y crema/pino 13,50:1. No es una certificación WCAG del sitio entero.
3. Pulsar WhatsApp de Plan con coach. **PASA** en las 12 pruebas con navegación local interceptada al destino exacto antes de contactar al proveedor. En la [repetición física anterior](qa-c54/recuperacion/traza.jsonl), OUKITEL abrió Business y el ZTE llegó a la [página oficial con opción de instalar](qa-c54/recuperacion/zte-whatsapp.png). Faltaba la aplicación. No hay evidencia de número incorrecto ni de fallo sistemático de wa.me o Chrome. La eliminación de la ventana nueva es preventiva. **NO PROBADO** el candidato nuevo en teléfonos ni el borrador nativo del ZTE. Para cerrarlo, probar con un cliente QA ya configurado, comprobar el plan en el borrador y regresar sin enviar. Sin cliente debe quedar disponible el correo en Planes. FALLA si el botón no navega, cambia el destinatario, pierde el nombre del plan o no se puede volver.

## 2. Curl de bíceps · FALLA de correspondencia confirmada

**El candidato principal es `cf-sw15-cable-curl`.** La [ficha, líneas 2471–2476](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/data/own-exercises.json#L2471-L2476) pide agarre recto, palmas arriba y flexión de ambos codos. La miniatura y las dos fotos activas muestran un asa individual con una mano, la otra al costado. Es una variante distinta. No puedo asegurar qué fotografía recordaba Marcos.

| ID | Resultado al comparar miniatura, inicio y fin |
|---|---|
| curl-con-barra | PASA visual. Barra y agarre bilateral coherentes. |
| curl-con-mancuernas | PASA visual. Dos mancuernas, sin cambio de persona ni equipo. |
| curl-en-maquina | PASA visual. Se conserva el apoyo y la máquina durante la flexión. |
| curl-martillo | PASA visual. Agarre neutro y trabajo alterno. No encontré un ID de bíceps independiente para «alterno». |
| cf-sw15-cable-curl | FALLA. La acción unilateral contradice la ficha. |
| cf-sw15-concentration-curl | NO PROBADO el punto exacto de apoyo. El codo parece sobre la rodilla en lugar de la cara interna del muslo descrita en líneas 2508–2510. Segundo candidato, sin base para pedir otra generación. |

[Lámina 1](revision-b/LAMINA-01-CURLS.png) · [Lámina 2](revision-b/LAMINA-02-CURLS.png). [SHA-256 de 18 imágenes y cinco clips según los manifiestos dot-2026-12 e higgsfield-selection](revision-b/medios-sha256.txt). Fuente de las revisiones de medios en `claude/correcciones-c51` a 0008ee89ca0ae952dabafb8a7dd50378a455bbdb. [exerciseThumb.ts](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/lib/exerciseThumb.ts) prioriza las poses seleccionadas frente a las previas y las fotos antiguas. La carpeta de miniaturas históricas por sí sola no reproduce la lista actual.

### Arreglo recomendado · 0 créditos

[Diagnóstico visual](revision-b/LAMINA-03-DIAGNOSTICO-Y-REUSO.png) · [Comparar las tres imágenes de sustitución](revision-b/curl-alternativa.png) · [SHA-256 y dimensiones](revision-b/curl-alternativa.txt). Revisé también inicio y fin a tamaño original. La alternativa conserva la misma deportista y el mismo aparato, con barra recta, ambas palmas hacia arriba y cable conectado a la polea baja.

1. Restaurar únicamente para este ID el conjunto `assets/exercises/sw15-approved/cf-sw15-cable-curl-{thumb,start,end}.webp` que ya referencia `src/data/sw15ApprovedCatalogPoses.ts`. La selección de `dot-2026-12` del 10-dic desplazó a la anterior. Cambiar la selección específica y su procedencia en el generador y el manifiesto asociado. Conservar la historia de la sustitución y la prioridad del resto. No mezclar imágenes verticales actuales y horizontales previas.
2. Comprobar en la lista de ejercicios, ficha y rutina el mismo equipo y persona, las dos manos, el cable y el paso inicio → fin. Usar la relación nativa de cada archivo, sin cortar la polea. Adjuntar las tres vistas en ambos temas. FALLA si reaparece el asa individual o se recorta la barra.
3. Ejecutar las pruebas exerciseThumb, sw15ApprovedCatalogPoses y higgsfieldSelection en src/lib/__tests__ después de integrar. **NO PROBADO** el cambio en una candidata. No hace falta comprar ni generar imágenes.

## 3. Videos provisionales · Decisión de auditoría

[Registro de selección, líneas 677–686](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/data/higgsfieldSelection.ts#L677-L686) y [componente, líneas 27–39](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/components/OwnExerciseMedia.tsx#L27-L39). El componente prioriza las fotos aprobadas en rutina si el video tiene reserva. Revisé los fotogramas de los clips del repositorio. El dictamen se refiere al material visual. La reproducción de una app modificada queda **NO PROBADA**.

| ID y captura | Decisión | Motivo | Rehacer el 18-dic, un intento |
|---|---|---|---:|
| [cf-sw15-step-ups](revision-b/detalle-cf-sw15-step-ups.png) | FALLA · Rehacer primero. Dejar fotos entretanto. | Sube sin regresar al suelo. La cabeza queda fuera del cuadro al elevarse, desde aproximadamente 2,25 s. Pedir cuerpo entero al subir y bajar, banco y pies visibles. | 5 cr |
| [extension-de-cadera-en-maquina](revision-b/detalle-extension-de-cadera-en-maquina.png) | FALLA de encuadre · Mantener fotos hasta rehacer. | Se distingue la pierna pero el encuadre excluye cabeza y parte alta del tronco. Abrir el plano y comprobar apoyo y retorno completos. | 5 cr |
| [press-cerrado-con-barra](revision-b/detalle-press-cerrado-con-barra.png) | PASA visual · Mostrar en la rutina. | La barra baja y vuelve arriba. Banco, manos y trayectoria son legibles. La reserva es el acabado violeta. | 5 cr |
| [toques-de-talon](revision-b/detalle-toques-de-talon.png) | PASA visual · Mostrar en la rutina. | Se distingue la alternancia lateral con pies y hombros en cuadro. El movimiento es más claro que la diferencia sutil entre fotos. Mantener la reserva de las fotos. | 5 cr |
| [cf-sw15-banded-lateral-walk](revision-b/detalle-cf-sw15-banded-lateral-walk.png) | PASA visual · Mostrar en la rutina. | Se distingue la banda y el paso lateral de apertura y acercamiento de los pies. La estética violeta no impide seguirlo. | 5 cr |

### Propuesta para Claude · Sin aplicar

```diff
--- a/src/data/higgsfieldSelection.ts
+++ b/src/data/higgsfieldSelection.ts
@@ -677,10 +677,8 @@
 export const MEDIA_PROVISIONAL: Readonly<Record<string, { photos?: string; video?: string }>> = {
-  'cf-sw15-banded-lateral-walk': { video: 'cgi-violeta' },
   'cf-sw15-step-ups': { video: 'cgi-violeta' },
   'estiramiento-de-cadera-arrodillado': { photos: 'diferencia-sutil' },
   'extension-de-cadera-en-maquina': { video: 'encuadre' },
   'glute_bridge': { photos: 'cgi-violeta' },
-  'press-cerrado-con-barra': { video: 'cgi-violeta' },
   'sentadilla-goblet': { photos: 'cgi-violeta' },
-  'toques-de-talon': { photos: 'diferencia-sutil', video: 'cgi-violeta' },
+  'toques-de-talon': { photos: 'diferencia-sutil' },
 };
```

Este diff indica el resultado esperado del registro generado. Si Claude acepta las tres decisiones, actualizar primero los veredictos de video y los campos provisional y provisional_reason en `assets/exercises/higgsfield-selection/manifest.json` y regenerar. Conservar origen, hashes de medios y decisión de fotos. Editar solo TypeScript rompería [la prueba de igualdad con el manifiesto](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/lib/__tests__/higgsfieldSelection.test.ts#L97-L107).

1. Ejecutar higgsfieldSelection.test.ts y ownExerciseMedia.test.ts, especialmente registro de los clips a partir de la línea 129. En [exerciseMediaUnified.test.tsx](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/src/components/__tests__/exerciseMediaUnified.test.tsx#L100-L143), la línea 125 aún exige la caminata lateral entre los provisionales. Sustituir esa expectativa por Step-ups y extensión en máquina. Verificar aparte que la caminata muestra video. Repetir la matriz de líneas 241–253 con movimiento reducido activo e inactivo y cubrir explícitamente los cinco IDs. Esperar video en tres y fotos en dos.
2. En una candidata QA, abrir Entrenar → rutina → Técnica para cada ID. Con movimiento reducido desactivado, reproducir un ciclo, pausar dos segundos y reanudar. PASA si los tres avanzan sin negro ni congelación y los otros dos conservan fotos y enlace a ficha. Verificar por separado el acceso en las cinco fichas. Adjuntar grabación, ID, equipo y SHA del APK. FALLA ante otra asignación, pérdida de fotos o reproducción estancada.

### Cotización sin ejecución

Referencia de planificación del [18-dic, sección E](2026-12-16-TODO.md) y [antecedente de cotización](https://github.com/marcosfeliz28/come-feliz/blob/0008ee89/docs/SALA_CLAUDE_CHATGPT.md#L4829). Un intento de 5 s, 720p, sin audio, con Seedance 2.0 Mini. El precio de trabajo es de 5 créditos por pieza para ese formato, incluso cuando el original dura más. Reconfirmar con referencias y duración exactas el día 18. La referencia histórica de 3 créditos por 3 s a 480p corresponde a otro modelo. **NO PROBADO** el precio final del proveedor.

Mostrar los tres existentes cuesta 0. Rehacer Step-ups cuesta 5 estimados. Incluir después extensión de cadera lleva el subtotal a 10. Rehacer los cinco serían 25. No sumar automáticamente a los 50 de la tanda anterior. Cotejar sus diez IDs con estas dos prioridades antes de autorizar. No se consumieron créditos.
