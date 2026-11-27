# Delta de citas de Fitoceramidas · no regresión independiente

**PASS en el alcance DOM/estilos/geometría y tipografía medidos.** 2026-11-27T13:33:56.925Z a 2026-11-27T13:34:24.725Z. Responsable: `/root/editorial_forms_chat`, revisor de producto/web distinto del autor del anexo. No se abrió ni exportó PNG; no se modificó UI, datos, fuentes, render records ni archivos de las dieciséis capturas conservadas. No es una revisión visual nueva ni prueba nativa.

## Dos fuentes reales, sin atribución retroactiva

- JS F3 preservado: `qa/historial/fuentes-f3/anexo.js`, SHA `7f3954603e8950f5f23b98ea376564506b897a323beccad10cf273eaf0add0b5`.
- JS F4 de este pase: `anexo.js`, SHA `af42b9a315dc08b9b57540f6f2937a79c817faf227af62c5b9e4c2a675a0df57`.
- CSS sin cambio: `25fd323f2f3235aa4e31d2742ce431502f6095d792393606c9be824e406d7f18`. Los once inputs actuales y cinco archivos V2 protegidos coinciden al inicio y al final.
- La intervención del autor solo agrupa dos colas de nombre de fuente para las URL exactas PMC9201759 y PubMed28407621. Datos, nombres literales, etiquetas accesibles y href se conservan. El [alcance declarado](delta-citas-phyto-alcance.json) y el [registro de cohortes](versiones-fuentes.json) separan dieciséis capturas F3 y cuatro futuras F4. Este PASS permite considerar la fuente candidata; no inventa la autorización ni fecha de congelación F4.

## Comparación real de los dieciséis escenarios

Se usaron los dieciséis primeros specs originales de la cola: idioma, tema, viewport, estado, parámetros y selector de scroll exactos del exportador. Por cada spec se abrieron dos contextos Chromium nuevos, DPR 2 y movimiento reducido. En uno se sirvió por interceptor únicamente el JS F3 preservado, con sus bytes exactos; en el otro se sirvió F4. Después de `document.fonts.ready`, dos cuadros y el mismo desplazamiento, se compararon el DOM completo de `#screen`, todas las propiedades CSS calculadas de cada elemento, rectángulos/client rects/métricas de scroll, fuentes y viewport.

**Resultado: 16/16 sin diferencias en ninguno de los cinco componentes.** El JSON conserva los hashes independientes F3/F4 de cada componente, conteos y specs completos. No se usó una comparación de código fuente como sustituto de DOM/estilos/geometría.

| ID original | Elementos | Propiedades CSS comparadas | Resultado |
| --- | ---: | ---: | --- |
| `vitamin-d-light-390` | 104 | 51064 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `vitamin-d-dark-390` | 104 | 51064 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `vitamin-d-en-dark-320-amount` | 104 | 51064 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `vitamin-d-es-light-320-cautions` | 104 | 51064 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `whey-protein-light-390` | 93 | 45663 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `whey-protein-dark-390` | 93 | 45663 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `whey-protein-en-dark-320-amount` | 93 | 45663 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `whey-protein-es-light-320-cautions` | 93 | 45663 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `shatavari-light-390` | 75 | 36825 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `shatavari-dark-390` | 75 | 36825 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `shatavari-en-dark-320-amount` | 75 | 36825 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `shatavari-es-light-320-cautions` | 75 | 36825 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `b-complex-light-390` | 80 | 39280 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `b-complex-dark-390` | 80 | 39280 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `b-complex-en-dark-320-amount` | 80 | 39280 | DOM/estilos/geometría/fuentes/viewport idénticos |
| `b-complex-es-light-320-cautions` | 80 | 39280 | DOM/estilos/geometría/fuentes/viewport idénticos |

Los dieciséis PNG físicos se cotejaron contra sus SHA y metadatos de captura F3; el JSON registra esos hashes. No se reexportaron ni se reescribieron tiempos, fuentes o dictámenes. La igualdad bajo F4 no convierte esas capturas en producidas con F4.

## Fitoceramidas: dieciséis configuraciones F4

ES/EN × 320/390 × claro/oscuro × texto 100/200%: **16/16 PASS**. Los rótulos completos conservan nombres/URLs y accesibilidad, `target=_blank` con `noopener noreferrer`, fuente Plex / Source cargada, controles≥48 px, texto funcional≥16 px, precauciones literales y ausencia del bloque de cantidad cuando no existe `dose`. No se activó ninguna fuente externa.

A tamaño nominal 16 px, las colas «meta-analysis (PMC)» y «barrier (PubMed)» —con sus espacios literales conservados— se agrupan con `white-space:nowrap`: no queda el paréntesis aislado y no hay desborde. Al 200%, esas mismas colas calculan 32 px y `white-space:normal`, con reflujo sin desborde. **Esto no significa ausencia de viudas al 200%:** se observaron 20 instancias de enlace cuyo último token pasó a otra línea. Root aceptó explícitamente el reflujo accesible sin desborde como criterio para esa escala. No se redujo letra ni se eliminó contenido para ocultarlo.

Cero errores JS, fallos de recursos, solicitudes externas o cambios de fuente durante el pase. No se acreditan validación clínica, teléfono, lector real, aprobación de Marcos ni cuatro nuevas capturas ya cerradas. Esas cuatro deben recibir preflight, autor, dos dictámenes y reapertura sobre sus propios bytes F4.

## Corrección del medidor y evidencia preservada

Dos intentos previos comparaban el orden de enumeración de variables CSS al serializar objetos. Chromium podía devolver las mismas propiedades/valores en orden distinto; esos avisos no demostraban un cambio de UI. Se preservan ambos reportes, y el cotejo final se repitió completo ordenando las claves, sin descartar propiedades, valores o elementos. Un error de ruta en la primera orden de archivado se corrigió; no afectó fuentes ni capturas.

| Intento previo preservado | SHA-256 |
| --- | --- |
| [delta-citas-phyto-no-regresion-precanon.json](historial/delta-citas-phyto-no-regresion-precanon.json) | `88709e2c9954a758693ffc96da3224a947e52c73a89e3b532b18ef72af189bc5` |
| [delta-citas-phyto-no-regresion-precanon-2.json](historial/delta-citas-phyto-no-regresion-precanon-2.json) | `90f986391385d3df1ffa467c13afc149cb20d5de9b0359fc90135dfd6c54d432` |

Script medidor: `/workspace/qa-annex-freeze4.cjs`, SHA `d7f58f51644d92aaf86cd5c1b431281df1396c3d5c832f4fad52f1b817d4234b`. [Evidencia JSON final](delta-citas-phyto-no-regresion.json). No se ejecutó el empaquetado.

**ChatGPT · Sesión 2.**
