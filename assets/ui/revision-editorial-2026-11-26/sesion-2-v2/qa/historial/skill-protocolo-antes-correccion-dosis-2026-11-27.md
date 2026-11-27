# Skill y protocolo vigente · verificación documental

27 nov 2026 · agente `editorial_supplements` · base sincronizada `0ab8fe6` y aclaración posterior del maestro. No se modificaron UI, imágenes, scripts, datos del catálogo o aprobaciones. Este informe es documental: no acredita por sí mismo triple chequeo de todas las piezas.

**Dictamen: PASS documental del protocolo actual.** Leí completos AGENTS de assets, recordatorio compartido, prompt maestro, skill del repositorio y prompt por pieza. El estándar requiere tres responsables distintos: autor técnico, editorial independiente y producto independiente. La reverificación del diseñador es un paso adicional, no sustituye al tercer responsable.

## Archivos exactos leídos

| Archivo | SHA-256 | Caracteres UTF-8 decodificados |
|---|---|---:|
| `assets/AGENTS.md` | `b5528cca2e36b4e004752c5a4665c6b9abd0a91458569897f5dfabfdb00406e3` | 6508 |
| `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` | `f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456` | 6887 |
| `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` | `c358f09f31067112df9093ad9132f8e30033f04538be0b4d33b107ea2967666a` | 10014 |
| `.agents/skills/come-feliz-editorial/SKILL.md` | `5af5b695cdcf686e0aa619f390daee35c6c643baff1038f4eecc4fcf3e3a5348` | 8987 |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md` | `3341c646f4d17505ba9a091ad6c8963198fa4bc988625d34ef4c8041835229c7` | 2849 |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/qa/preflight.py` | `1f02d1a5f905d3e892c1c55c14aabe23e52e414a12bf7d4405d4481b0e2a301f` | 1294 |

Los hashes corresponden a los archivos actuales de este workspace, no a una supuesta instalación de cuenta o en otra PC. Volví a consultar `skills.list` con autoridad `executor`: devolvió lista vacía y sin warnings. La existencia de `.agents/skills/come-feliz-editorial/SKILL.md` y su enlace desde AGENTS son reales; no prueban su registro como skill de cuenta ni activación en un ordenador ajeno.

## Triple chequeo y reverificación

La tabla del recordatorio, el apartado trazable de AGENTS y el skill coinciden en:

1. Autor técnico: original/ID, textos/datos, composición, materiales, anatomía/objetos y recorte.
2. Editorial independiente: otro agente abre los mismos bytes y compara calidad y referencia.
3. Producto independiente: un tercer agente, distinto del autor y del editorial, comprueba uso, textos, estados, tamaño y disponibilidad por scroll.
4. Diseñador: reabre la versión corregida, confirma SHA final y contrasta las observaciones. Si cambian los bytes se repiten los pases afectados; un PASS antiguo no vale para el archivo nuevo.

Los tres pases deben conservar responsable, fecha, SHA, evidencia, alcance y dictamen. La evaluación editorial, la aprobación de Marcos, la integración, la app/teléfono y la impresión permanecen separadas. Cuando falta un pase, el propio texto exige dejarlo pendiente; no permite llamarlo triple chequeo completo.

Como muestra de trazabilidad —sin extrapolar al lote aún en producción— cotejé `qa/plan-dark-390-render.json`, su informe editorial y el pase de producto referenciado. Autor/diseñador, auditor A y auditor B figuran como responsables distintos sobre `9dc3dc0de16ef94aae3c2cc281620eff3075376ef4f20b856183d32aeaab2f7a`, con reverificación adicional. Este cotejo documental no reemplaza abrir el PNG en ese pase ni demuestra que otra pieza ya haya terminado su circuito.

## Prueba del preflight de cuatro lecturas

Inspección del script: la lista `read` contiene exactamente cuatro `read_text()` completos: skill, prompt por pieza, recordatorio y maestro. El bucle devuelve todos sus contenidos al diseñador; guarda ruta, hash y número de caracteres junto al brief específico.

Además ejecuté el script en una prueba sin mutación: intercepté su única llamada a `Path.write_text` en memoria, de modo que no se creó un registro de producción falso. Resultado: cuatro lecturas completas, sus cuatro cuerpos presentes íntegramente en la salida y hashes de los bytes actuales exactos, incluido el maestro aclarado. No se generó foto, exportación, PNG o PDF ni se tocó el script.

Los registros históricos que contienen versiones anteriores del maestro o dos lecturas se conservan como historia de ese proceso. La aclaración actual no reescribe la evidencia anterior ni finge que los cuatro textos se devolvieron en un momento en que no se hizo. La documentación de entrega expresa esa limitación.

## Consistencia con las instrucciones directas

- Producción continua de candidatos: respeta «haz todo lo pendiente sin parar» y la revisión posterior de Marcos. No introduce una aprobación rutinaria entre piezas. Tampoco convierte la autonomía en permiso de publicar o integrar.
- Relectura por pieza y comparación: se identifican ID, referencia exacta, estado, defectos previos, exclusiones, resolución y criterio. Una fotografía comienza después de cerrar el circuito de la anterior; las mediciones DOM sin exportación pueden recorrer escenarios.
- Calidad profesional: fotografía realista, material mate, tipografía y controles editables, acentos/cifras/espaciado, contraste, 320/390, temas, estados y movimiento reducido. No se imita un aval médico para dar apariencia de seriedad.
- Dosis: el skill y el prompt de V2 restringen explícitamente el encargo **de estas candidatas de Sesión 2**. No convierten «sin dosis» en regla universal ni autorizan borrar las cantidades documentadas del catálogo de la app. Fuentes y precauciones no se confunden con una prescripción o revisión clínica.
- Alcance: Sesión 2 conserva Coach, servicios, retos/plan/seguimiento y las filas asignadas de suplementos; no duplica Ejercicio ni produce en silencio 512 fotografías individuales.
- Custodia: conserva originales, hashes, aprobación por archivo y la distinción entre archivo/web/app/teléfono/impresión. No presume una prueba física a partir de un PNG.

## Observación encontrada y resuelta antes de cerrar

Detecté dos frases heredadas del maestro que decían que los controles permanecían planos, en tensión con la sección posterior que exige profundidad física mate. Lo comuniqué a root. Root aclaró ambas frases sin cambiar UI o imágenes; volví a leer el maestro completo. Ahora distingue texto/iconos vectoriales nítidos de controles con profundidad mate sobria. El hash de esa versión aclarada figura en la tabla y la prueba de preflight ya la devuelve.

No encontré otro fallo documental concreto en los cinco documentos vigentes. La comprobación del inventario final, sus bytes y sus tres pases por archivo corresponde al cierre de cada pieza y al manifiesto, no se presume por haber aprobado este skill.
