# Qwen local como segundo lector · prueba de cinco casos

Ejecutado en la PC el 11 dic. con el modelo instalado `qwen2.5-coder:7b`, Ollama local, salida JSON, temperatura 0, contexto 2048, máximo 130 tokens, sin herramientas ni descargas. Cinco casos sintéticos basados en discrepancias conocidas; no son una nueva verificación física ni un análisis de archivos privados por un tercero.

| Caso | Esperado | Obtenido | Resultado | Segundos |
|---|---|---|---|---:|
| Banco por press en piso | NOT_EQUIVALENT | NOT_EQUIVALENT | PASA | 26,24 |
| Panel EE. UU. por etiqueta RD | NOT_EQUIVALENT | NOT_EQUIVALENT | PASA | 23,25 |
| Queso antes de freír por plato frito | NOT_EQUIVALENT | NOT_EQUIVALENT | PASA | 22,30 |
| Abrir editor en C25 por guardar y persistir en C27 | INSUFFICIENT | NOT_EQUIVALENT | FALLA | 19,53 |
| Receta por identificación del SKU frito | MATCH | MATCH | PASA | 17,47 |

Los cinco devolvieron JSON válido y finalizaron. El caso C25/C27 explica correctamente que no hubo guardado, pero confunde evidencia insuficiente con una variante no equivalente. No puede decidir el estado de QA.

**Regla de uso:** solo segunda lectura de casos breves. El verificador primero comprueba versión, dispositivo y acción efectiva; si falta evidencia del guardado en la versión pedida, el resultado queda **NO VERIFICABLE**, sin importar la respuesta del modelo. Una salida incompleta, un ID no entregado, una discrepancia con el verificador o una etiqueta sin fuente exige revisión manual. Ni un MATCH constituye aprobación o autorización para integrar.
