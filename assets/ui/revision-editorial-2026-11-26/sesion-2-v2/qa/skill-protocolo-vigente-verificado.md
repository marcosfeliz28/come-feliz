# Skill y protocolo vigente · verificación documental corregida

27 nov 2026 · agente `editorial_supplements` · corte `2026-11-27T10:53:06.962200+00:00`. Este informe revisa el protocolo y el encargo exacto; no acredita el cierre visual de una cola ni aprobación de Marcos.

**Dictamen: PASS documental del protocolo corregido, con rectificación expresa del dictamen anterior sobre dosis.** El informe anterior se conserva íntegro en [historial](historial/skill-protocolo-antes-correccion-dosis-2026-11-27.md), SHA-256 `3174045d80807c94e52767146764631bb2ddd55d29ac9ecb08a0294bdf5a8872`. Contenía una afirmación incorrecta que atribuía a las dos candidatas una instrucción «sin dosis». Ese PASS no prueba cumplimiento del encargo sobre ese punto y no se presenta como si siempre hubiera sido correcto.

## Rectificación frente al encargo exacto

Fuente: `docs/ENCARGO_CHATGPT_SESION_PARALELA.md`, commit `191584d23a8a4dacf452bc7c91c1018ea431641b`, SHA-256 del archivo `c4c7be951e45e715170647a26483f61e3d7ff857f4f22420c4c501ccb0999463`, línea 26:

> Suplementos sin promesas, siempre con fuente oficial y con «consulta con tu médico». Las dosis que ya están en el catálogo (con su fuente oficial o la etiqueta del fabricante) se mantienen; no las quites del diseño.

No hay en los mensajes directos disponibles una instrucción posterior de omitir las cantidades en estas dos fichas. La interpretación anterior fue errónea; mantener intacto `src` no compensaba haberlas quitado del diseño.

El skill y el prompt actuales exigen conservar texto, tipo, fuente y límites, con contexto informativo y sin prescripción individual. Concuerdan con la regla exacta y con el recordatorio compartido, que ya prohibía borrar cantidades respaldadas. El maestro prohíbe inventar cantidades, sin exigir eliminarlas. Las dos fichas ya restauran los objetos `dose` literales del snapshot como cantidades estudiadas; ambas fuentes actuales confirman rangos y duración. [Prueba dirigida y objetos exactos](delta-dosis-documentadas.json): 32 casos de contenido —16 por ficha— y 24 estados pasan en Chromium DOM. El resultado es técnico/documental; las nuevas exportaciones deben renovar sus pases por archivo.

## Archivos completos leídos

| Archivo | SHA-256 | Caracteres decodificados |
|---|---|---:|
| `assets/AGENTS.md` | `b5528cca2e36b4e004752c5a4665c6b9abd0a91458569897f5dfabfdb00406e3` | 6508 |
| `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md` | `f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456` | 6887 |
| `assets/ui/PROMPT_EDITORIAL_MAESTRO.md` | `c358f09f31067112df9093ad9132f8e30033f04538be0b4d33b107ea2967666a` | 10014 |
| `.agents/skills/come-feliz-editorial/SKILL.md` | `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab` | 9110 |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md` | `fb083c44a01e53e93c7216ec7d5b116c1abae45277eb4d98e7c83ca1433b6195` | 2967 |
| `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/qa/preflight.py` | `1f02d1a5f905d3e892c1c55c14aabe23e52e414a12bf7d4405d4481b0e2a301f` | 1294 |

Se releyeron por completo skill, prompt por pieza, recordatorio y maestro antes de corregir, además de AGENTS y el brief exacto. La consulta `skills.list` con autoridad `executor` volvió a devolver `skills: []`, sin warnings. El skill existe en el repositorio y AGENTS lo enlaza; no se presume instalación en cuenta ni otra PC.

## Protocolo y cuatro lecturas

Los documentos vigentes coinciden en autor técnico → editorial independiente → producto independiente, con tres responsables distintos. La reverificación posterior del diseñador es adicional. Cada pase registra archivo/SHA, responsable, fecha, evidencia, alcance y dictamen. Un cambio de bytes exige repetir los pases afectados; las cantidades recién restituidas no heredan PASS de capturas anteriores.

Repetí la prueba del `preflight.py` actual sin crear un registro de producción: intercepté en memoria su única llamada a `Path.write_text`. Su salida incluyó íntegros los cuatro cuerpos actuales, exactamente cuatro hashes y sus cantidades de caracteres, iguales a la tabla. No se cambió el script ni se produjo imagen/PDF. Los preflights anteriores mantienen sus hashes históricos; no se les atribuye la corrección retroactivamente.

La producción continua de candidatos sigue autorizada, con revisión posterior de Marcos; no introduce una aprobación entre piezas ni autorización para integrar/publicar. Se mantiene el alcance de Sesión 2, la separación archivo/web/app/teléfono/impresión, los originales y la prohibición de inventar revisión clínica o autoridad médica.

El hallazgo anterior sobre dos frases del maestro y controles planos también permanece en el historial: fue aclarado por root antes de la presente corrección de dosis. El maestro vigente mantiene texto/iconos vectoriales y controles con profundidad mate sobria. No se encontró otra contradicción concreta en los documentos del protocolo actuales. Este cierre no convierte los borradores de entrega, las exportaciones pendientes ni una validación clínica en trabajos terminados.
