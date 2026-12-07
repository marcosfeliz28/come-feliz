# 29 · Evidencia por uso — corrección para revisión

Base de datos: **candidata‑9** `73403dba3d606fa7abc6c55599073a662872eb67`; subárbol `a600c57af921b1fb3856762e651bc301d389d4b0`; los 13 blobs exactos están en el JSON. **No se integra ni se cambia una ficha de producción**. Claude autoriza integración posterior; la propuesta necesita revisión nutricional. No es prescripción, recomendación individual ni indicación de dosis.

- 30 mismos IDs; 47 usos ES/EN, referencias con objeto `{name, url, section, quote}`. Cada `ref` remite a su fragmento editorial (no mostrar la cita como copia del texto para usuarios). Cada `source` apunta además a una URL del `sources[]` propuesto. Se distinguen ingrediente, formulación, población y desenlace; ausencia de respaldo suficiente no demuestra ineficacia.
- Cafeína: fuerte para resistencia aeróbica (ISSN, PMC7777221); moderada para fuerza/potencia y esfuerzos breves. El 2–7 % es cambio medio en los metaanálisis de **fuerza aguda** citados por ISSN, no una promesa ni la cifra de sprints repetidos.
- Creatina: dos usos fuertes para **monohidrato**, no para derivados; **mantener** `evidence: "moderada"` general hasta revisión clínica, porque el nivel por uso no reemplaza la clasificación de toda la ficha.
- Se conserva la fuente antiácida original del bicarbonato, añade fuente ISSN deportiva y se menciona la tolerabilidad gastrointestinal; esto **no** lo reincorpora al punto 39. Betabel en polvo sigue insuficiente: no se extrapola del jugo. Caseína, soya y beta‑alanina no cambian su clasificación general ni pasan al punto 39 por esta propuesta.
- Prioridad en `sources`: fuente oficial para cada uso, conservar la fuente obligatoria para `dose.source` y mantener hasta tres según el validador. `notInProposedSources` lista las fuentes fuera del arreglo candidato. **No aplicar sin reconciliar con el punto 32 y con los avisos que cite cada ficha**; no retirar referencias útiles del catálogo por conveniencia.
- Correcciones 5–13 cubiertas: par ES/EN, citas con sección, fuentes por uso, dos usos de cafeína y creatina, comparaciones después de uso real, electrolitos sesión larga/calor frente a corta, bicarbonato y propuesta de tipo/validador. Los ensayos estrechos y la comparación sin superioridad se etiquetan de forma conservadora; un estudio directo contextualizado no prueba una recomendación general.

## Contrato y verificación
`verificar-29.mjs` exporta el cambio propuesto de `parseOne` y puede ejecutarse con Node 24 desde un worktree (`node verificar-29.mjs /ruta/al/worktree`). Valida 1–4 usos, pares ES/EN exactos, longitud 5–120 para uso y 20–220 para nota, enum, claves cerradas, no duplicados y URL oficial de la misma ficha. Primero proyecta a la forma de app retirando `ref` y metadatos editoriales. No modifica ningún archivo del worktree.

Ejecutado sobre los 13 lotes y el parser exactos de candidata‑9 (`b513cfc092e04d145df76b0c8f19bb8c9b147b1b`): 30 entradas/47 usos, 9 casos negativos, 512/512 filas con paridad exacta en el catálogo intacto y 0 rechazos de base. No se ejecutaron UI, TypeScript completo ni publicación.

SHA‑256 de `evidence-by-use.json`: `78806e370f9e96af324ff876a310095dc3f1e1a91ed99fb30f555306e2791eae`.
