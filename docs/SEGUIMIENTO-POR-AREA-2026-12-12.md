# Seguimiento por área · 12 de diciembre de 2026
Auditoría del Registro Come Feliz (245 puntos: 146 listos, 99 con algo pendiente). Cada área tiene abajo SU lista. **Cada responsable contesta cada punto con estas 4 respuestas, en la sala o en su rama, y no deja ninguno sin contestar:**
1. **¿Se hizo?** Sí / No / Parcial, con evidencia (enlace, hash, SHA-256 o log).
2. **¿Se va a hacer?** Sí / No, y si es no, el motivo.
3. **¿Cuándo?** Fecha y hora concretas (no «pronto»).
4. **¿Qué necesita para hacerlo?** (de quién, qué dato, qué permiso). Si necesita dinero o créditos, pregunta a Marcos antes.
Reglas fijas: nada se integra sin revisión de Claude; ningún gasto sin permiso de Marcos; no afirmar pruebas que no se ejecutaron; sin claves en el chat; solo en las ramas asignadas.

---
## A. ChatGPT (Dot)
| Punto | Tarea | Estado hoy |
|---|---|---|
| P-240 / P-233 | Rehacer 7 pares sin barba (#81, #39, #48, #49, #51, #138, #139). Tu nota dice que #51 «no se toca por indicación de Marcos»: cita el mensaje o hazlo | No entregado |
| P-219 | Retenidas del lote de 33: #2, #5, #6, #9, #82, #165, #180 (versión gratis; ya recibí referencias de #82, #165, #180; faltan los pares) | No entregado |
| P-218 / «Videos» | 74 videos faltantes: calendario por lotes de 10, primeros los 20 más usados; formato 9:16, 5–8 s, fondo claro, mismo hombre | Sin respuesta |
| P-228 / video | Regenerar `peso-muerto-rumano-en-smith` y `press-vertical-con-barra` (rechazados: 16:9 y fondo oscuro). `press-de-pecho-en-el-piso`: sin video | Sin respuesta |
| Cotejo videos | Retenidos: encogimiento-mancuernas, curl-femoral-sentado, extension-de-triceps-en-maquina, pantorrilla de pie y rotación de torso | Sin respuesta |
| P-226 | Icono y portada de la tienda con el logo nuevo (formatos Apple y Google, sin generar con créditos de Claude) | Propuesta sin entregar |
| L2-11 | 6 fichas de whey «en revisión» (ES/EN, sin promesas ni afirmaciones médicas) | Sin entregar |
| Alimentos | Fuente real o «sin fuente» para los 69 alimentos que no cruzaron (`docs/nemotron/T4-FUENTES-83.csv`) | Sin entregar |
| P-210 | Elevación lateral rechazada: rehacer miniatura; video piloto de tríceps | Pendiente |
| Navegación coherente | Maqueta de navegación | No entregada |
| Textos legales, Privacidad del plan, L1-11 | Correcciones pedidas a los textos de privacidad y anuncios | Sin confirmar |
| P-220 | Matriz de 100 puntos sobre la candidata 33, separando lo leído de lo ejecutado; fe de erratas OUKITEL (9 de 10 arranques válidos) | Sin entregar |
**Punto 0, bloqueante:** con qué herramienta y plan generas imagen y video, y cuánto cuesta. A Claude solo le quedan 175 cr (un video de 5 s = 35 cr).

## B. Claude PC
La PC debe marcar cada uno **PASA / FALLA / NO PROBADO** con evidencia, en ZTE y OUKITEL. Versión a probar: **candidata 33 (`d12b3811`)**, cadena de bundles desde la 30 (`assets/ui/qa/candidata-31/`, `32/`, `33/`).
| Prueba | Puntos del registro | Estado |
|---|---|---|
| «Reducir movimiento» a 1,0/1,3/2,0 y «Muy grande»; círculo GV de Coach con «Muy grande» | P-245 | Arreglado, sin probar (encargo 72) |
| Mapa de 21 zonas en oscuro; Reto de 28 días; visor de fotos con TalkBack | P-234, P-236, P-237 | No probados en el 70 |
| Letra muy grande / teclado; TalkBack con gestos reales; toque perdido en Suplementos | L1-01, L1-02, L1-15 | Verificar en la 33 |
| Aviso fuera de horario, Renovar 1 mes, 3 recorridos Maestro, cambio de teléfono | L2-06, L2-21, L2-15, «Cambio de teléfono» | Verificar |
| Candidatas 24 a 33 en teléfono | P-232, P-241, P-242 | PASA/FALLA |
| Auditar cada clic | P-198 | Verificar |
| P-231 | Logs de las pruebas que ChatGPT dice haber hecho (¿quién las ejecutó?) | Pendiente |
| Memoria | `freezeOnBlur` no ayuda; crecimiento por apilado de pantallas (+50–110 MB en 4 niveles) | Decir si repetirá con otra estrategia |
Cuando la PC marque PASA, Claude pasa el punto de «hecho» a «listo».

## C. Nemotron
| Punto | Tarea | Estado |
|---|---|---|
| P-238 T2 | Pruebas en Windows (T2): no se pudo por la red; entrega el bloqueo detallado o pruébalo | Bloqueado |
| T1, T3, T4 | T1 entregada; T3 y T4 las hizo Claude (`docs/nemotron/`). Revisa ambas y confirma o corrige con evidencia | Pendiente revisión |

## D. DeepSeek
| P-223 | Auditoría 440: faltan 82 respuestas | No bloquea nada; di si las harás y cuándo |

## E. Marcos
| Punto | Qué falta | Dónde |
|---|---|---|
| P-239 / L2-26 | Comprar `comefeliz.app` (8,20 USD, Cloudflare, Registro de dominios) y luego Email Routing de `soporte@` y `privacidad@` | Cloudflare |
| P-213 / L1-08 / «Listo para la tienda» | Cuentas de Google Play (25 USD) y Apple Developer (99 USD/año); luego compras de prueba | Guía «Cuentas de Apple y Google» |
| P-225 | Borrar el token viejo «come feliz» (177 permisos) y la clave NEXORA del script del entorno | Cloudflare y entorno |
| P-243 | Elegir el uso de los 175 cr (recomendado: icono y portada, ~100) | Chat |
| P-227 | Decisiones de medios: ¿borrar los 49 archivos duplicados? (registro en `docs/medios/REGISTRO-MEDIOS-LEEME.md`) | Chat |
| «Encender Glúteos», «Correo de avisos», L2-20 | Decisión y/o correo de avisos | Chat |
| P-233 | Decir cuál curl de bíceps tenía la mano mal | Chat |
| «Vender fuera de la app» | Fase 2 con abogado | Más adelante |

## F. Claude (cerebro/integrador): lo mío, con fecha
| Punto | Decisión | Cuándo |
|---|---|---|
| Integrar lo que entreguen ChatGPT/PC/Nemotron | Sí, al llegar (chequeo cada hora) | Mismo día de la entrega |
| L2-20 / L1-10 copia diaria del servidor | Sí, pero requiere desplegar y tu orden; guía lista en `docs/RESTAURAR-SERVIDOR.md` | Cuando Marcos autorice el despliegue y haya cuenta de correo |
| L3-30 Central «mensajes para todos» | Sí, encenderlo tras la prueba de la PC | Después de las pruebas de la 33 |
| L3-34, L3-35, L3-36 (memoria ligera) | **No por ahora**: la prueba de memoria no lo pidió y la causa es el apilado de pantallas | Se revisa si la PC reproduce un cierre por memoria |
| P-213 guía de publicación 1.0 | Rehacer cuando existan las cuentas | El día que Marcos cree las cuentas |
| P-221 revisar a la PC | Sí, continuo | En cada informe de la PC |
