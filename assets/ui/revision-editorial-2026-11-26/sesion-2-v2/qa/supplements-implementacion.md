# Suplementos V2 · implementación del módulo

Archivo único modificado: `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/modules/supplements.js`. No se tocaron `src`, CSS/core ni módulos ajenos. No se generaron ni exportaron imágenes.

## Qué cambió

- Catálogo real de 512 IDs únicos, con nombres ES/EN, categorías, niveles y alias tomados de los 13 lotes JSON. Nueve categorías y conteos cotejados: 24, 47, 38, 54, 22, 30, 191, 7, 99. Datos mínimos dentro del módulo, sin dosis o enlaces de fabricantes.
- Búsqueda local sin acentos ni distinción de mayúsculas, por ambos idiomas/ID/alias; filtros de categoría y botón Todos, contador de coincidencias, carga incremental de 24 resultados y recuperación de búsqueda vacía.
- Fotografías representativas de categorías mediante los nueve `art/*-384.webp` indicados por root. Rejilla en clases compartidas para dos columnas; no hay iconos genéricos de sol/matraz que pretendan identificar sustancias.
- Solo Espirulina y Valeriana tienen ficha modelada. Las otras 510 entradas son referencias legibles sin flecha, enlace falso ni acción que abra otro ingrediente. El visor externo debe declarar este alcance de prototipo. La paginación sí permite recorrer las 512 referencias.
- Espirulina: escena ilustrativa con pie fuera de la foto; evidencia limitada con alcance concreto y enlace MedlinePlus inmediato. Valeriana: respaldo pequeño con hoja/leyenda, sin gran tarjeta vacía ni fotografía botánica no verificada; evidencia insuficiente y NCCIH inmediato.
- Fuente oficial y fecha de **consulta** visibles junto a evidencia. No se inventó revisión médica. Contexto, precauciones y «consulta con tu médico» en ambos idiomas, sin dosis, marcas, pauta de toma o promesas. Las fotos de categorías no identifican composición.
- Estados ready/empty/loading/error en las tres páginas. Los estados de carga/error del catálogo local son escenarios de diseño, no peticiones de red reales. Una foto rota de Espirulina conserva el resto de la información y utiliza el respaldo pequeño.

## Fuentes oficiales consultadas ahora

27 nov 2026, herramienta `search_service.open`:

- [MedlinePlus: Blue-Green Algae](https://medlineplus.gov/druginfo/natural/923.html), líneas 48–90: grupo de bacterias; posible efecto sobre presión arterial en algunas personas con hipertensión y datos insuficientes para otros usos; contaminación/hepatotoxicidad, enfermedades autoinmunes e interacciones.
- [NCCIH: Valerian](https://www.nccih.nih.gov/health/valerian), líneas 116–137: raíces/rizomas, evidencia insuficiente, resultados de sueño inconsistentes, efectos adversos e interacciones con alcohol/sedantes; fecha de actualización de fuente visible: mayo de 2025.

La clasificación de evidencia se conserva desde el catálogo, no se presenta como un sistema de grados validado por la app. Estas comprobaciones no constituyen una revisión clínica ni una recomendación de consumo. El módulo no utiliza los bloques de dosis ni fabricantes del JSON existente.

## Pruebas realizadas

`node --check modules/supplements.js`: PASS. Smoke del módulo con CF simulado: 24 combinaciones (tres vistas × cuatro estados × dos idiomas) sin contenido vacío/undefined; búsqueda «espirulina», búsqueda sin acentos «proteina de suero» y filtro Probióticos → siete resultados: PASS. Los datos se comprobaron contra los lotes: 512 entradas/512 IDs y los nueve conteos exactos. Falta que root ejecute la prueba DOM real, tema/ancho, foco/teclado, texto ampliado y el triple chequeo de exportaciones una a una.

## Clases locales que core/CSS deben resolver

Además del contrato: `.supplement-results` (lista sin marcadores ni sangría), `.category-copy` (fila nombre/conteo), `.category-name`, `.category-count` (cifra tabular, no empujar nombre), `.supplement-image-status` (franja sobria, ícono 24–32 y texto 16). Si root prefiere clases comunes puede cambiarlas sin alterar el contenido.

## Excepción de nombre visible para respetar «sin marcas»

La auditoría de nombres encontró `zma` en el catálogo. Conservo ID y dato original sin tocar `src`; el rótulo de presentación de esta propuesta es **Zinc, magnesio y vitamina B6 / Zinc, magnesium and vitamin B6**, ordenado por ese nombre. La fuente comercial oficial reconoce el término como marca registrada; por eso no lo mostré como nombre de ingrediente. Fuente comprobada: [SNAC, página del producto](https://snac.com/products/zma-nightcap). Los conteos y búsquedas por alias/ID permanecen.

## Corrección de contexto al volver del detalle

Tras el hallazgo de root, añadí sincronización de `q`, `category` y `supp-limit` con `CF.params` y la URL local (`history.replaceState`). Los enlaces de Espirulina/Valeriana incluyen explícitamente estos valores. Core puede volver al catálogo conservando la búsqueda, categoría y el tramo visible tras la navegación; también funciona el historial del navegador. No hay `localStorage`, cuentas, datos de salud o envío a un servidor. Limpiar filtros elimina esos parámetros. La fecha de consulta queda comentada como exclusiva de las dos URL oficiales verificadas, nunca heredada por las otras referencias.

Prueba DOM real posterior en Chromium/HTTP local: buscar «espírulina» sin perder coincidencia, filtrar Otros, abrir Espirulina y volver con Atrás conserva `q`, `category`, campo, selección y un resultado; sin errores JS. No se guardaron capturas. La prueba por `file://` está bloqueada por política del navegador; la verificación válida se hizo sobre el servidor local existente.
