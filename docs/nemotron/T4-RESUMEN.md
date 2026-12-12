# T4 - Resumen del cruce de 83 alimentos

1. Entrada: 83 alimentos pendientes de fuente (docs/FUENTES-ALIMENTOS-PENDIENTES-2026-12-10.md).
2. Base: base-nutricional/alimentos_app.csv, 13.552 filas; se usaron las 13.366 con es_preferido=1.
3. Método: coincidencia por nombre normalizado (ES/EN); no se compararon ni atribuyeron valores nutricionales.
4. Exacta: 10 (arroz con pollo, asopao de pollo, chicharrón de cerdo, mofongo, pastelón, pasteles en hoja, frijoles refritos, lomo de cerdo, whey, granola).
5. Aproximada: 4 (pollo/res/cerdo guisado vs «Guiso de...», tres leches); requieren revisión manual.
6. Sin coincidencia: 69 (6 candidatos por nombre descartados por ser otra preparación: habichuelas crudas, ensalada griega, té con leche, quesadilla de huevo).
7. Fuentes que trae el CSV en las 14 coincidencias: USDA_FNDDS 10, USDA_SR_Legacy 4.
8. Duda: el documento de pendientes dice que los valores de estos alimentos no coinciden (±2 %/±1 g) con registros equivalentes; la coincidencia de nombre NO autoriza asignar fuente.
9. Duda: no se verificó el borrador de Dot (rama chatgpt/entrega-total); no se tocó src/data.
10. El CSV usa las columnas id_pendiente, alimento, coincidencia, id_csv, nombre_csv, fuente_csv, estado_verificacion_csv, nota (distintas de las propuestas en ENCARGO_NEMOTRON T4).
