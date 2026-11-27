# Sesión 2 · resultado del cotejo de integración

**REVISAR integración y evidencia.** Los 62 PNG que Marcos aprobó conservan sus bytes y su aprobación. El examen actual corresponde a la traducción de esos diseños a código y a las capturas web entregadas por Claude.

Se cotejaron los 29 pares solicitados de Suplementos: páginas 01–20, 37–42, 52, 54 y 62 del PDF aprobado. Resultado consolidado: **10 pares con paridad suficiente, 17 con ajustes y 2 con tramos no equivalentes**. Varios pares comparten el mismo ajuste. No son 17 errores clínicos ni 17 defectos distintos.

## Cómo se comprobó

- El revisor editorial abrió ambos archivos de los 29 pares: 14 PASS, 13 REVISAR y 2 NO_COMPARABLE.
- El revisor de producto abrió los mismos 58 archivos: 19 PASS, 8 REVISAR y 2 NO_COMPARABLE.
- Root abrió las 29 integradas y reabrió ocho referencias críticas. Añadió a 01/02/13/14 el ajuste nominal del grupo «tu médico»; no reescribió los dictámenes independientes.
- Un cuarto agente contrastó código, 13 lotes/512 registros, cantidades y procedencia. Otro examinó las correcciones nuevas de los flujos mediante 43 PNG y fuente.

[Resultado por par y SHA](resultado-suplementos.json) · [Editorial](editorial-suplementos.md) · [Producto](producto-suplementos.md) · [Código y datos](fuentes-suplementos.md) · [Correcciones de flujos](correcciones-flujos.md).

La fuente fijada es **9cc02a2ad0ab477c29135f91bab68a40567f523d**. Las 29 capturas de Suplementos se añadieron en **91b03f0**, las correcciones de Formulario/Chat en **78e634a** y los dos Coach examinados en **226b5e7**. No se atribuye una captura posterior a un archivo anterior. La [matriz inicial](matriz-suplementos.json) permanece inmutable como entrada del cotejo; este informe y resultado-suplementos.json registran su cierre.

El head observado al cerrar, **e91d67245754bcab5301082f2694a0cf68bd6a6a**, solo incorpora documentación/QA respecto del corte probado. Se verificaron sin cambios los caminos de código/configuración y los 92 registros PNG referenciados entre los dos cortes; ese número incluye referencias de contexto y no amplía los 43 archivos abiertos por el pase de flujos. El [registro de cierre de fuentes](cierre-fuentes.json) conserva cada ruta/hash y el listado de diferencias. No se atribuyen capturas o pruebas nuevas a ese merge.

## Correcciones de Suplementos para Claude

| Prioridad | Evidencia | Acción concreta y criterio de cierre |
| --- | --- | --- |
| Alta | 05/06, Whey | Volver al estado aprobado «Sin fotografía individual». La botella y el plato dibujados no son la fotografía aprobada y desplazan evidencia/cita. Conservar el recurso histórico, sin asignarlo de nuevo a esta ficha. Revisar la selección por ID en supplement.tsx:84,124–129 y supplementImages.ts:122. |
| Media | Aviso común; observado también en 01/02/13/14 | Recuperar el grupo localizado «tu médico» / «your doctor» a tamaño nominal. La integración deja «médico.» aislado y perdió el tratamiento de anexo.js:31–32. No reducir letra; permitir reflujo ampliado sin desborde. |
| Media | 03,07,09/10,11,17/18 | Recuperar grupos de edad/unidad/frecuencia y colas de cita del diseño: «ages 19 to 70», «30 grams a day», «revisión oficial», «root powder» y «meta-analysis (PMC)». Conservar cifras, literal, URL y nombre accesible. La agrupación al 100 % no debe imponer desborde al ampliar. |
| Media | 39–42, Espirulina y Valeriana | Reconciliar la jerarquía con las dos plantillas V2 aprobadas: la ficha genérica coloca Qué es antes de Evidencia y cambia título/alias/copy. Espirulina conserva foto y pie, pero su evidencia deja de estar en la portada. Conservar todos los datos y fuentes por scroll. |
| Criterio de contenido | 39–42 y fecha junto a la cita | La integración reproduce el catálogo; parte del texto V2 era una formulación editorial distinta. Registrar y resolver esa diferencia con el contenido aprobado y el nutricionista, sin presentar el cambio como pérdida de cantidades. Una fecha Consultada solo puede restaurarse con su procedencia documentada; no inventarla para 512 registros ni llamarla revisión clínica. |
| Media | Índice/ficha de zma, fuera del tramo inicial | Portar el nombre visible genérico aprobado «Zinc, magnesio y vitamina B6» / EN a nombre y accesibilidad. Mantener ID, alias de búsqueda, registro y cantidades originales. Los componentes actuales imprimen s.name directamente. |
| Media | Binomios científicos | Registrar la cursiva real IBM Plex Sans Italic ya existente y comprobar su selección en web/iOS/Android. La fuente pide italic pero no registra esa cara por los caminos examinados. No se presume qué síntesis hace cada plataforma. |
| Evidencia pendiente | 54/62 | Aportar portada EN oscuro 320 sin scroll, equivalente al aprobado. Las capturas entregadas comienzan en Cantidades estudiadas; sirven para cotejar ese bloque, no la portada. No se infiere que falte contenido. |

La navegación Atrás añadida al catálogo es una diferencia funcional justificada: no se solicita retirarla para igualar un PNG. El código define salida por historial y destino alternativo; el gesto y la conservación efectiva de consulta, categoría, scroll y foco requieren una prueba de recorrido. «Explorar suplementos» también debe comprobarse al entrar desde una ruta profunda distinta del catálogo.

Los 81 ID con recurso individual de imagen registrado no reciben aprobación automática por existir en un mapa. Las 18 variantes WebP de categoría fueron recomprimidas: dimensiones iguales, bytes/píxeles distintos. El cotejo visual mantiene el motivo y no demuestra una pérdida perceptible por ese cálculo; documentar la transformación y reutilizar originales exactos cuando no haya necesidad de recodificar.

## Correcciones de los flujos: qué cerró y qué falta

Ya se observaron en los archivos nuevos la localización de las doce matrices EN, entrada limpia frente a validación tras interactuar, seguimiento identificado como ejemplo, cabecera Atrás de Chat y WhatsApp completo por scroll.

Quedan estos puntos concretos:

1. **Guardado afirmado sin acuse.** intake.tsx:266 añade draftSaved en cualquier error, mientras saveIntakeDraft devuelve Promise<void> y absorbe errores de almacenamiento. Condicionar el mensaje a un guardado confirmado o describir honestamente las respuestas conservadas en sesión. No se afirma haber provocado una pérdida real de datos.
2. **Confirmación contradictoria.** El helper confirma que falta consentimiento incluso con casilla marcada y Reintentar activo. Renderizarlo según el estado real; recapturar ese error.
3. **Error EN incompleto.** La captura termina dentro del aviso y no enseña su final ni Reintentar. Aportar el tramo completo en inglés.
4. **200 % no demostrado.** Las primeras 1900 filas RGBA del archivo rotulado text200 son exactamente iguales a la matriz nominal. Registrar método de ampliación, tamaño efectivo y evidencia nueva. DPR 2× no equivale a texto 200 %. El hallazgo es sobre la prueba entregada, no sobre una incapacidad nativa demostrada.
5. **Coach limpio sin recaptura.** Los PNG disponibles siguen incluyendo el toast rojo y son anteriores al arreglo de SVG. Recapturar desde el código corregido; no se pide repetir a ciegas un cambio de código que ya existe.
6. **Cargo actualizado sin evidencia correspondiente.** Los pies antiguos no prueban el copy posterior de b5b0c84. Renovar las capturas con el cargo confirmado, sin convertir a Marcos en médico/nutricionista.

La fuente actual mantiene chat y compras apagados. El texto de conversación de un fixture no se considera una clave de interfaz sin traducir. No se enviaron formularios, mensajes ni avisos ni se probaron cuentas reales.

## Datos, pruebas y límites

Los 13 lotes conservan **512 registros**: 248 reference, 66 studied, 52 label, 131 none y 15 sin dose. Los **994 textos de cantidad ES/EN** coinciden al normalizar espacios no separables y cada cantidad apunta a una de sus fuentes. Eso es fidelidad de datos, no comprobación clínica de 895 referencias de fuente (incluyen repeticiones; no son 895 documentos únicos).

El cuerpo/cantidad/precauciones declara 16 px nominales, 18/21 en los ajustes examinados. No se encontró una reducción de esos estilos a 14 px. Los PNG web son 1× y los aprobados 2×; no se convierte esa diferencia de resolución en una acusación sobre el tamaño de letra.

La validación estática se reproduce en copia aislada de 9cc02a2: TypeScript PASS, lint sin caché PASS y tres suites existentes de Suplementos/56 pruebas PASS. Los intentos iniciales de copia parcial y los errores de resolución conservados en caché quedan en el historial; no se atribuyen a defectos del código de la app. Una prueba adicional de QA, separada de los tests nativos originales, renderizó SupplementScreen real para los 512 ID en ES y EN: **1024/1024 casos PASS**, incluidas 1024 aperturas del aviso. Comprueba nombre/evidencia/nota/cautelas, títulos y presencia de cantidades, ausencia de dose y literal normalizado. Solo se mockean Router, SafeArea e iconos, como en la prueba original. No verifica foto, geometría, contraste, navegación, clínica o dispositivo; por eso no sustituye los REVISAR visuales. Los 571 archivos de fuente originales quedaron intactos. [Driver y límites](validacion-estatica/README-qa512.md) · [Resultado](validacion-estatica/resultado-qa512.json). Los registros de ejecución están en validacion-estatica/.

El [PDF de comparación](reporte-pdf/cotejo-integracion-suplementos.pdf) contiene los 29 pares, sin recortar las 58 imágenes ni sobreimprimir texto sobre ellas. **Páginas 28/29: tramos distintos, no comparación de portadas equivalente.** Los rótulos y el píxel original se conservan; ampliar el PDF no añade detalle al PNG 1×. El PDF tiene revisión del autor y dos pases de empaquetado independientes; no es prueba de imprenta, captura nueva de la app ni nueva aprobación visual.

No hubo modificaciones de src, aprobados, fotografías, atlas o vídeos. Este cierre entrega diferencias verificables y criterios de recaptura a Claude. La integración revisada permanece REVISAR; la aprobación de los 62 originales se mantiene.
