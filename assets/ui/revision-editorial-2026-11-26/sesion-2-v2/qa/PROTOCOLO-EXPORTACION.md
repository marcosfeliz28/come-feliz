# Exportación individual y triple chequeo · Sesión 2 V2

Fuentes: AGENTS y recordatorio compartido sincronizados desde 0ab8fe6; skill del proyecto y prompt por pieza. Hay 41 casos nuevos en cola-exportacion.json, más Coach claro existente: 42 PNG finales previstos.

1. Antes de cada archivo, leer completos los cuatro textos que devuelve preflight.py: skill, prompt por pieza, memoria compartida y maestro. Pedir salida de herramienta suficiente (12000 tokens), sin truncar las lecturas. Abrir la referencia exacta.
2. Exportar un único PNG con render-one.cjs; abrirlo y evaluar composición, objetos/anatomía, materiales/luz, letras/controles/recorte. El técnico automático no sustituye este juicio.
3. Entregar el mismo archivo y SHA a auditoria_paridad (editorial) y auditoria_imagenes_b (producto). Ambos son distintos del autor/editorial_coach_services. Cada uno abre los bytes, compara requisitos y registra responsable, fecha, alcance y PASS/REVISAR/RECHAZAR. Escriben qa/ID-independent.md y qa/ID-product.md.
4. Si falla un pase, archivar candidato/reporte anterior, corregir de forma localizada y repetir los pases sobre el nuevo SHA. Cambios de UI compartida requieren coordinación y verificación de archivos afectados; no heredar PASS de otros píxeles.
5. Tras ambos PASS, el diseñador reabre el PNG y comprueba SHA. Cierra designerPass, independentPass, independentProductPass y finalReverification; solo entonces sigue la siguiente exportación. No esperar aprobación del root entre archivos rutinarios.
6. Medir estados DOM sin generar imágenes puede automatizarse; no hacer lotes ciegos de exportaciones. No producir PDF u otras fotos mientras corre esta cola. Informar cada 3 cierres y defectos de inmediato.
7. Los dos Coach que ya existían reciben producto independiente sobre sus bytes exactos; si SHA idéntica, se conserva su revisión editorial de ese archivo con nota de fuente. No simular que un archivo antiguo se renderizó con código nuevo.

Todo es candidato: no src, no envío, compra, permisos, publicación ni aprobación de Marcos presumida. Las rutas externas quedan como referencias estáticas; índice de 512 entradas y 2 plantillas de detalle, preguntas provisionales y ejemplos explícitos. Las seis pruebas PDF se harán después, de una en una, con autor y dos revisores distintos y apertura final.
