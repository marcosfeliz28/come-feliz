# Deltas y revisiones · anexo de Suplementos

La entrega anterior permanece conservada. [Comprobación de sus 98 archivos](derivacion-y-v2-conservada.json). La ampliación crea cinco fichas y utiliza el catálogo de 512 referencias con siete detalles operativos; no cambia los datos ni `src`.

| Hallazgo | Corrección del anexo | Evidencia |
| --- | --- | --- |
| V2 perdía la escala 200 % en resultados creados tras buscar. | El derivado reaplica la escala al bloque sustituido. | QA web independiente y derivación exacta de cuatro cambios del módulo base. |
| El regreso conservaba foco/posición solo para las cinco fichas nuevas. | El contexto se restaura también desde Espirulina y Valeriana. | Recorridos independientes de las siete fichas. |
| Un título universal confundía referencia, estudio, etiqueta y falta de cantidad. | Título específico por tipo; la ausencia de `dose` omite sección, título y foco de cantidad. | Preexportación editorial, controles de cantidad y QA web. |
| La nota de consulta aparecía después del enlace de cantidad. | Nota y contexto del producto preceden al enlace; la frase del fabricante se localiza como oración. | DOM y capturas desplazadas por archivo. |
| «También se llama» presentaba un término de búsqueda D3 como equivalente de toda la vitamina D. | «Términos de búsqueda» / «Search terms», manteniendo los alias literales. | Primer PNG REVISAR, preservado; corrección bajo RFROZEN2. |
| «Médico» quedaba aislado en el aviso corto. | Grupo nominal sin salto a tamaño normal, con reflujo al 200 %. | Revisión independiente y nuevo PNG. |
| Edades y unidades se partían en lugares poco claros. | Agrupación nominal local que conserva el texto exacto y permite reflujo ampliado. | Cotejos de texto y geometría a 320 px. |
| Whey repetía el tipo estudiado en título, rótulo y literal. | Se retira el rótulo adicional; permanecen título, tipo de datos, literal, consulta y fuente. | Pieza 7 REVISAR; RFROZEN3 y nuevas revisiones. |
| Nota de auditoría añadía rizoma a la etiqueta Shatavari. | Lectura local real confirma raíz en polvo; corrección de evidencia y método con historia conservada. | Informe de corrección, mismo SHA del PDF y datos de catálogo intactos. |

En la etapa RFROZEN3 se renovaron las seis exportaciones anteriores, de modo que las primeras dieciséis piezas quedaron en esa versión. Esas seis se renovaron de una en una con preflight, comparación binaria, dos revisiones nuevas y reapertura. Los informes `*-comparison-f3.json` registran el resultado real de cada comparación; no se presume identidad antes de medirla. No se trasladan los PASS de una versión retirada a píxeles nuevos.

La retirada editorial de la pieza 7 y el PASS de producto de esa versión se conservan juntos: la fidelidad del dato no sustituye el acabado editorial. Todos los cierres siguen siendo candidatos pendientes de Marcos, separados de app, clínica, teléfono e impresión.

## Fuente actual y confirmación del dueño

Se detectó y corrigió un puntero local de Git atrasado. El cotejo explícito contra `6a00241` conserva idénticos los trece lotes y cinco objetos, los helpers/componente y los paquetes. La sala actual confirma la revisión por un nutricionista distinto de Marcos; queda rectificada la recomendación inicial de tratar ese proceso como no acreditado. El cambio es documental y de contexto, sin modificación de datos ni píxeles. Se versiona el prompt sin reescribir lecturas: las once primeras exportaciones usan v1; las siguientes leerán v2. [Cotejo](actualizacion-fuente-6a00241.json) · [Versión del protocolo](versiones-lectura.json).

## Cierre localizado F4

La pieza 17 de Fitoceramidas quedó REVISAR editorial por un final de cita aislado, aunque producto había dado PASS. Se preservó esa versión y se agruparon únicamente dos colas de nombres de fuente para sus URL exactas, sin cambiar texto, datos, href, accesibilidad o CSS. Los cuatro PNG de Fitoceramidas pasan ahora por F4 y un ciclo completo nuevo. Los dieciséis cierres F3 se mantienen con sus fuentes y tiempos reales: el cotejo independiente de sus dieciséis escenarios acredita DOM, todos los estilos calculados, geometría, fuentes y viewport idénticos bajo F4. Por ello la antigua meta de veinte archivos sobre una sola congelación queda sustituida por dos cohortes explícitas, 16 F3 y 4 F4, sin atribución retroactiva.

A tamaño nominal no quedan los paréntesis de PMC/PubMed aislados. A 200 % se permite reflujo y pueden existir finales de cita en otra línea, sin reducir letra ni desbordar. [Delta independiente](delta-citas-phyto-no-regresion.md) · [Registro de versiones](versiones-fuentes.json).
