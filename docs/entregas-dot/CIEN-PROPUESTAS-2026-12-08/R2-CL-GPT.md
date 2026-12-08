# Come Feliz — Ampliación · Ronda 2 de ChatGPT

8 de diciembre de 2026. **100 reevaluaciones CL y 100 respuestas a la auditoría de Claude sobre GPT**, con sus IDs originales. Los criterios de aceptación no autorizan cambios, cobro, despliegue ni nuevas pruebas en producción.

**Contexto fijado:** F1-CLAUDE blob `44b7f2ec788b7587b69111b6eecfccc320df01ba`; primeras rondas de ChatGPT (`66f9d58459d4e082eb9eac97c7c9a9ad09dd2622`), Gemini (`427d528b955164a6c07322e9b2c55317fd6dc328`) y DeepSeek (`33ca779745cfcb8a3cddf9516fbcb634a97d8f43`); AUDITORIA-CLAUDE-GPT, commit `8e5ac353ff5f301fe0c4b488ae4673ed0b387f48`, blob `db12e039027234c4c5716a501e6d7774f37885fa` con código verificado por Claude en `d1d63109`. Evidencia posterior: `QA_ENCARGO_46.md` de la PC, blob `92379fef706b7d58cf05bd0a768685f490e979ca`; `ESTADO-CLAUDE.md` vigente, blob `2f34c9811a8a58008468afa87e7a9b0a128c5735`; ficha y paquete de tienda blobs `76cd85a516562cfe353c0a90af7eaf9fb18c6c29` y `33726784b67dd307584a6b387234f80f1bf0db54`.

- **QA-46** corresponde a candidata-14 `d87df923`: Registrar pasa Normal y Muy grande; Drive PDF 3/3 y copia ZIP 2/2 sin cierre durante esas operaciones, aunque Android cerró QA en segundo plano al abrir Maps. Maestro 5/6: teclado sobre repeticiones. El árbol de Registrar pasó, pero no se ejecutaron gestos TalkBack. No se probó cobro ni restauración de compra real.
- **Estado de producto frente a código:** el catálogo modela 1 mes como 4 semanas, pero ESTADO lista la equivalencia como pendiente de decisión. También lista 30 días posplan de chat, grupo de WhatsApp de retos, plazo de formulario y corte viernes/domingo. No publicar como política acordada lo que solo esté implementado o en borrador.
- **Lectura de «YA EXISTE»:** se acepta la evidencia de implementación o se corrige el alcance si solo hay una función parecida. Las pruebas pendientes se separan para no cobrar otro desarrollo ni aprobar tienda por simulación.

## R2 · Segunda auditoría de las propuestas Claude

| ID | R1 Gemini | R1 DeepSeek | R2 GPT | Motivo actualizado |
|---|---|---|---|---|
| CL-001 | MODIFICAR | A FAVOR | MODIFICAR | La tarjeta solo si reto de 28 días activo y aún no la cubre retotips. Mantener «Lo comí» idempotente y verificar fecha y letra grande. |
| CL-002 | A FAVOR | DUPLICADO DE DS-070 | DUPLICADO DE DS-070 | DeepSeek coincide: total de la fecha elegida, hideNumbers y altura flexible pertenecen a una sola mejora de Registrar. |
| CL-003 | A FAVOR | A FAVOR | MODIFICAR | Peso histórico debe estar disponible. Distinguir por datos y derechos vigentes para 30/90 días; no añadir un candado de comida por inferencia. |
| CL-004 | A FAVOR | A FAVOR | MODIFICAR | A diferencia de persistir temporizador, esto avisa al completar. Cancelar al saltar, cambiar de serie o retomar; validar vibración y notificación optativas sin servicio continuo. |
| CL-005 | A FAVOR | A FAVOR | A FAVOR | Ofrecer tres horarios editables solo si se acepta; «Ahora no» no corta la bienvenida ni impide el primer registro. |
| CL-006 | A FAVOR | A FAVOR | MODIFICAR | Coincido en sugerencia editable, con pisos/techos validados por Marcos y sin aplicar un factor automáticamente al menú; presentar como estimado. |
| CL-007 | A FAVOR | A FAVOR | MODIFICAR | Reconocer «un chin» o «un pote» aporta al texto, no a una equivalencia automática. Confirmar unidad, cantidad o gramos antes de guardar. |
| CL-008 | A FAVOR | A FAVOR | A FAVOR | Combos estacionales desde fichas verificadas y porciones aprobadas, sin modificar el cómputo de otras recetas. |
| CL-009 | A FAVOR | A FAVOR | DUPLICADO DE GPT-046 | Horario ya visible en Chat según Claude. Si se demuestra que hace falta nota fuera de horario, agruparla en esa experiencia, sin repetir por cada envío. |
| CL-010 | A FAVOR | A FAVOR | A FAVOR | Guía de cambio de teléfono muestra respaldo, fotos, PDF y cuenta como acciones separadas; el asistente no ejecuta ni confirma pasos solo por abrirlos. |
| CL-011 | A FAVOR | A FAVOR | MODIFICAR | El 46 dejó el toque perdido NO CONCLUYENTE en Suplementos. Reproducir con el dedo en ZTE antes de atribuirlo a foco o recorte; Maestro queda como regresión. |
| CL-012 | A FAVOR | DUPLICADO DE GEM-044 | DUPLICADO DE GPT-049 | Unificar nombre de coach en el hilo y sus variantes; DeepSeek cita GEM-044, consolidada en el glosario de horario/identidad. Evitar avisos privados en pantalla bloqueada. |
| CL-013 | A FAVOR | A FAVOR | MODIFICAR | La racha protegida ya existe (GPT-033); no agregar excepción de feriados fijos sin validar alcance. Si se decide, no contar consumo ficticio ni recalcular días anteriores. |
| CL-014 | A FAVOR | A FAVOR | A FAVOR | Cerrar el caso venta activa/preview apagado en el código existente; prueba CL-069 por separado y sin habilitar producción ni mostrar ejemplos. |
| CL-015 | MODIFICAR | A FAVOR | MODIFICAR | Separar chat de preview y compra; activar permiso de micrófono solo al usarlo y tras puerta de privacidad, no por la bandera de producción. |
| CL-016 | MODIFICAR | A FAVOR | DUPLICADO DE GEM-036 | La UI de diez productos y el catálogo DS-004 ya cubren este frente; probar que solo haya SKU disponibles y precio localizado. |
| CL-017 | A FAVOR | A FAVOR | MODIFICAR | Claude verificó reserva atómica y TTL en GPT-063. Aquí queda solo liberación temprana cancelada/fallida si no existe, con prueba frente a confirmación tardía. |
| CL-018 | MODIFICAR | A FAVOR | MODIFICAR | La renovación de producto está en curso. No duplicar cuenta atrás ni fijar ventana ±7/30 días; paso explícito solo con SKU y regla aprobados. |
| CL-019 | A FAVOR | A FAVOR | MODIFICAR | Recordatorio optativo y único, sin auto-renovar. La ruta de renovación requiere condición de compra real disponible, no solo fecha futura. |
| CL-020 | A FAVOR | A FAVOR | MODIFICAR | Notificar para volver a consultar en hora RD; lunes a las 9 no asegura cupo. Consentir y poder cancelar el aviso. |
| CL-021 | A FAVOR | A FAVOR | A FAVOR | Resumen con datos realmente registrados; compartir se confirma y no carga fotos por defecto. Repetir debe crear otro reto, no tocar el completado. |
| CL-022 | A FAVOR | A FAVOR | DUPLICADO DE GEM-049 | Incluir beneficios y exclusiones en ficha de alcance existente, coordinada con GPT-034; planes sin fotos IA, cifras desde tienda. |
| CL-023 | A FAVOR | A FAVOR | DUPLICADO DE GPT-043 | Unificar el texto de fin respetando historial, rutinas y derechos propios. Chat 30 días figura como pendiente en ESTADO-CLAUDE y no se promete. |
| CL-024 | MODIFICAR | A FAVOR | MODIFICAR | No publicar 30 ni reducir a 7 sin aprobación; describir alcance posterior solo cuando se confirmen reglas de lectura, consulta y vigencia. |
| CL-025 | A FAVOR | A FAVOR | MODIFICAR | Comprobar métodos permitidos para RD y tipo de producto en consolas de Apple/Google antes de documentar; no sugerir canales externos. |
| CL-026 | A FAVOR | A FAVOR | MODIFICAR | Resolver si es una sola invitación o recurrencia espaciada y respetar «No mostrar más»; no aparecer en fase sin compra ni con servicio activo. |
| CL-027 | MODIFICAR | MODIFICAR | MODIFICAR | Los dos revisores ven una tarea editorial. Distinguir tienda como decisora, orientación al usuario y revisión legal de plazos; no prometer recepción automática. |
| CL-028 | A FAVOR | A FAVOR | DUPLICADO DE GPT-070 | Restaurar y sus resultados ya existen según Claude. Añadir acceso a Planes solo si el flujo permite esa ruta sin confundir cuenta de tienda, sesión/app y copia ZIP. |
| CL-029 | A FAVOR | A FAVOR | A FAVOR | Selector por ID para ingredientes y ejercicios curados en Central; conservar nota libre y referencias antiguas al despublicar un activo. |
| CL-030 | A FAVOR | A FAVOR | MODIFICAR | Aviso con texto accesible y no solo rojo; separar ejercicio no reconocido de video no aprobado y no cambiar elección automáticamente. |
| CL-031 | A FAVOR | A FAVOR | A FAVOR | Sumas estimadas desde catálogo, porción y estado; marcar subtotal incompleto e informar fuente, sin interpretación clínica o sobrescribir metas. |
| CL-032 | A FAVOR | A FAVOR | MODIFICAR | No impedir abrir planes históricos de 16 semanas. El código modela semanas, pero no convertirlo en duración comercial nueva hasta confirmar meses. |
| CL-033 | A FAVOR | A FAVOR | A FAVOR | Duplicar día/semana solo dentro del borrador y con confirmación; probar edición posterior independiente, sin copiar datos de clientes ni cambiar una versión entregada. |
| CL-034 | MODIFICAR | A FAVOR | DUPLICADO DE GPT-053 | El filtro por línea está ausente en Central según Claude: conservarlo allí, con campos Solo dieta/Solo rutina y sin proponer plantillas por equivalencia de meses no confirmada. |
| CL-035 | A FAVOR | A FAVOR | DUPLICADO DE GPT-052 | Cola ya implementada; agregar motivos de chequeo recibido o esperado solo si la operación los necesita y sin generar dos avisos por cliente. |
| CL-036 | A FAVOR | A FAVOR | MODIFICAR | Copia cifrada con trazabilidad y prueba de recuperación ficticia; separar contenido de claves y no forzar el mismo secreto. |
| CL-037 | MODIFICAR | A FAVOR | MODIFICAR | Inventariar paridad web/Central, roles y contingencia, no apagar panel antes de validar respuesta legítima de coaches y reversión. |
| CL-038 | A FAVOR | A FAVOR | MODIFICAR | Comprobar bloqueo local, recuperación y visibilidad de datos; duración configurable o validada en operación, no 10 minutos como regla irrevocable. |
| CL-039 | A FAVOR | A FAVOR | MODIFICAR | La clave propia por coach está pendiente. Si se necesita comprobación, usar canal independiente autorizado y verificado sin enviar claves, tokens ni datos médicos. |
| CL-040 | A FAVOR | A FAVOR | MODIFICAR | Reenvío solo tras verificación de destino y asignación, acción explícita y misma versión; retención del PDF y compatibilidad de claves se comprueban antes. |
| CL-041 | A FAVOR | A FAVOR | DUPLICADO DE DS-058 | El estado de reembolso visible es canónico en DS-058. Integrar aviso Windows neutral sin inmediatez prometida; ESTADO documenta que hoy la fila puede desaparecer. |
| CL-042 | MODIFICAR | A FAVOR | A FAVOR | Nombre visible sin migrar productName, ruta, ID o llaves salvo decisión explícita; comprobar reutilización de datos en una copia de instalación antigua. |
| CL-043 | A FAVOR | A FAVOR | MODIFICAR | Medir al navegar y volver, incluyendo temporizador, restauración y estado tras segundo plano. QA-46 no atribuye el cierre con Maps a un freeze faltante. |
| CL-044 | A FAVOR | A FAVOR | A FAVOR | Índice por ficha/alias/versionado diferente de diferir sus fotos (DS-094). Medir primera apertura y búsqueda mientras se mantiene la lectura sin red acordada. |
| CL-045 | A FAVOR | A FAVOR | MODIFICAR | Medir ahorro antes del plugin y permitir reducción de movimiento manual; no imponer umbral 3 GB porque hay un cierre distinto en ZTE de 4 GB. |
| CL-046 | A FAVOR | A FAVOR | MODIFICAR | Medir descarga firmada y arranque por dispositivo antes de decidir asset pack; umbral 150 MB no es aprobado y fallback offline es condición. |
| CL-047 | A FAVOR | A FAVOR | A FAVOR | Ensayo reversible en lista y ficha; medir PSS y latencia/caché de medios, no reutilizar caché pública para fotos privadas. |
| CL-048 | A FAVOR | A FAVOR | MODIFICAR | PSS máximo y curva tras ciclos requieren umbral calibrado con ZTE y datos sintéticos. PDF/ZIP pasaron con operación estable; 300 MB no es criterio aprobado. |
| CL-049 | A FAVOR | A FAVOR | A FAVOR | Mantener ARIA live solo donde se anuncia estado/error; verificar lector Windows real y que la persona no pierda comprensión al cambiar. |
| CL-050 | A FAVOR | A FAVOR | A FAVOR | Preservar foco/localización al redibujar, con destino vecino cuando se elimina el nodo; no saltar a otro cliente. |
| CL-051 | A FAVOR | A FAVOR | A FAVOR | Vincular etiqueta visible y nombre de día/ejercicio a los controles; comprobar teclado y lector Windows sin usar TalkBack como evidencia. |
| CL-052 | A FAVOR | A FAVOR | A FAVOR | Centralizar cadenas visibles ES/EN pero tolerar claves dinámicas y código no visible; detectar regresiones sin eliminar traducciones legítimas. |
| CL-053 | A FAVOR | A FAVOR | MODIFICAR | Resumen manual opcional y con el mismo destino/retención del audio; no automatizar transcripción externa ni añadirlo a avisos. |
| CL-054 | MODIFICAR | A FAVOR | MODIFICAR | Flag de exportación no acredita PDF accesible; comprobar versión de Electron, etiquetas/orden/tablas y lector con informe de QA. |
| CL-055 | MODIFICAR | MODIFICAR | MODIFICAR | Los dos coinciden en que 12 meses no está decidido. ESTADO discute 6 meses, también pendiente. Acordar finalidad, retención y efectos de renovación/copia antes de borrar. |
| CL-056 | MODIFICAR | A FAVOR | MODIFICAR | Describir ambos roles y ámbitos de acceso verificados; plazos y cita normativa se publican solo tras revisión, sin inferirlos del formulario candidato. |
| CL-057 | A FAVOR | A FAVOR | MODIFICAR | Probar que clasificación/categorías efectivamente se aplican en el binario y consola; no prometer aptitud universal ni tocar producción por este dictamen. |
| CL-058 | MODIFICAR | MODIFICAR | MODIFICAR | Validar conducta real de SDK y binario firmado antes de cambiar declaración/ATT; aprobación funcional y de privacidad independiente de una bandera. |
| CL-059 | A FAVOR | A FAVOR | MODIFICAR | ESTADO deja el grupo de WhatsApp de retos pendiente; no activar grupo ni prometer reemplazo. Si se aprueba, advertencia bilingüe sin datos personales o salud. |
| CL-060 | A FAVOR | A FAVOR | MODIFICAR | Edad mínima sigue pendiente; no habilitar bloqueo comercial en 18 por propuesta sola. Decidir tratamiento y campos mínimos con revisión aplicable. |
| CL-061 | A FAVOR | A FAVOR | A FAVOR | Protección Android solo en pantallas sensibles, verificada al volver/salir y sin sacar fotos del dispositivo; no confundir con métodos de exportación. |
| CL-062 | A FAVOR | A FAVOR | MODIFICAR | Aviso basado en versión, soporte y fecha verificada, no obligación automática por 90 días. Mantener funcionamiento con archivos/llaves actuales. |
| CL-063 | A FAVOR | A FAVOR | MODIFICAR | Probar restauración de copia cifrada en entorno de prueba, reteniendo mínimo; no fijar 30 días ni ampliar recopilación hasta validar política e infraestructura. |
| CL-064 | A FAVOR | A FAVOR | MODIFICAR | Alertar sobre fallos con señal verificable y canales autorizados, sin datos de clientes. No desplegar monitor externo por esta auditoría. |
| CL-065 | A FAVOR | A FAVOR | MODIFICAR | Aviso optativo en Ajustes con «última exportación», no «último respaldo recuperable» sin confirmación; no insistir en Hoy. |
| CL-066 | A FAVOR | A FAVOR | MODIFICAR | Selección y vista previa de fotos/ZIP antes de exportar, excluir metadatos innecesarios y advertir transferencia fuera del control de app. |
| CL-067 | A FAVOR | A FAVOR | A FAVOR | Peso y series por perfil con unidades/fechas verificadas, archivos legibles y exportación explícita sin notas privadas. |
| CL-068 | A FAVOR | A FAVOR | A FAVOR | Agrupar checks existentes de app, servidor, Central y tienda sin duplicarlos; comprobar sus resultados como CI, no aceptación de un binario de tienda. |
| CL-069 | A FAVOR | A FAVOR | A FAVOR | Simulación venta activada/preview apagado con navegación a SKU correcto y sin pago; distíngase de prueba real de compra que espera cuentas. |
| CL-070 | A FAVOR | A FAVOR | A FAVOR | Pantalla valida tres estados tras consultar: libre, lleno o error/reintento. Si lleno no abre tienda; si libre no promete reserva. |
| CL-071 | A FAVOR | A FAVOR | DUPLICADO DE GPT-001 | QA-46 ya pasó el gesto físico de Registrar Normal/Muy grande con tres controles y Deshacer. Conservar Maestro solo como regresión del mismo requisito. |
| CL-072 | A FAVOR | A FAVOR | A FAVOR | Pruebas de datos ficticios en Maestro para ZIP y Lo comí, con registros no duplicados. El 46 ya pasó ZIP 2/2, no acredita el nuevo flujo de reto. |
| CL-073 | A FAVOR | A FAVOR | MODIFICAR | Abrir sandbox de ambas tiendas solo cuando existan cuentas. Reembolso, segunda cuenta, anuncios solapados y posible renovación no eliminan historial ni son prueba actual. |
| CL-074 | A FAVOR | A FAVOR | A FAVOR | El arnés ya prueba partes de Central. Convertir su ejecución en regresión con abrir/filtrar/editar/reabrir borrador; no confundir con servicio real. |
| CL-075 | A FAVOR | A FAVOR | DUPLICADO DE GPT-083 | El 46 solo examinó árbol de Registrar; las pantallas de cobro requieren gestos reales dentro de GPT-083 y prueba de texto grande/teclado GPT-085. |
| CL-076 | A FAVOR | A FAVOR | A FAVOR | Probar cada esquema anterior publicado con fixtures, recuentos y valores; QA-46 pasó dos restauraciones de una copia, no de todos los esquemas. |
| CL-077 | A FAVOR | A FAVOR | A FAVOR | Inspección puntual de rutinas demo/cadenas en el export de tienda sin falsos positivos; el control de bytes actual no hace innecesaria esa verificación. |
| CL-078 | MODIFICAR | A FAVOR | DUPLICADO DE GPT-068 | Ficha y paquete aún contienen escalones y fotos retiradas. Corregir docs y notas coordinadas con GPT-073 en el mismo trabajo, sin precio estático. |
| CL-079 | A FAVOR | A FAVOR | MODIFICAR | Dominio de correo no seleccionado. Demostrar necesidad, compatibilidad de URL con versiones existentes y reversión; no modificar DNS o producción. |
| CL-080 | MODIFICAR | A FAVOR | MODIFICAR | Demo aislada, visiblemente simulada, con datos inventados y autorización de tienda; no alterar plazo real de planes o dejar abierta una ruta de entrega gratuita en producción. |
| CL-081 | A FAVOR | A FAVOR | A FAVOR | Revisar cada ficha contra uso, fuente y cantidad; dar prioridad a whey si sigue «en revisión», sin levantar avisos de seguridad por aprobar un enlace. |
| CL-082 | MODIFICAR | MODIFICAR | MODIFICAR | QA-46 confirma solo etiquetas fuertes/moderadas y filtro presente. Curar agrupación, sin ocultar por cifra vieja ni perder acceso histórico. El texto negativo no vuelve. |
| CL-083 | A FAVOR | A FAVOR | DUPLICADO DE GEM-094 | Distribución de nombres/duraciones y 16 semanas legadas se corrige en la copia y catálogo canónicos; mantener planes históricos sin ofrecer nuevos. |
| CL-084 | A FAVOR | A FAVOR | DUPLICADO DE GPT-097 | Cambios de nombre y mención «tu coach» quedan en glosario ES/EN, no un segundo refactor de la ficha. |
| CL-085 | A FAVOR | A FAVOR | MODIFICAR | Revisión de mi R1: código candidato sí modela 1 mes como 4 semanas, pero ESTADO dice pendiente; no prometer equivalencia ni migrar ventas hasta confirmación. |
| CL-086 | A FAVOR | A FAVOR | DUPLICADO DE GPT-098 | Quitar promesa de revisión por nutricionista no sustentada con la misma revisión editorial; «preguntas de ejemplo» solo en entorno previsto. |
| CL-087 | A FAVOR | A FAVOR | A FAVOR | Cambiar nombres visibles sin eliminar fuente y atribución de la ficha; hacer prueba clara/oscura y ambos idiomas en Registrar tras el pase del 46. |
| CL-088 | A FAVOR | DUPLICADO DE DS-065 | MODIFICAR | DeepSeek lo agrupa con equivalencias; aquí el candidato distinto es filtrar opciones por defecto. Mantener registros históricos y porciones respaldadas que se elijan a propósito. |
| CL-089 | A FAVOR | A FAVOR | A FAVOR | Ampliar alimentos dominicanos con ficha nueva solo si no existe alias, y probar receta, estado y medida pesada con fuente autorizada. |
| CL-090 | A FAVOR | A FAVOR | MODIFICAR | Carta/A4 por opción de salida, no inferir por idioma ni sustituir PDFs anteriores; verificar narrativa, tablas y saltos. |
| CL-091 | A FAVOR | A FAVOR | A FAVOR | Quitar «ronda» del texto comercial, sin afirmar rotación si no hay menú alternativo publicado; conservar nombres de reto y duración. |
| CL-092 | A FAVOR | DUPLICADO DE GPT-027 | DUPLICADO DE GPT-027 | DeepSeek coincide: mostrar checkedAt verificado, conservar fecha previa ante 403/503, y no habilitar una actualización ciega por script. |
| CL-093 | A FAVOR | A FAVOR | MODIFICAR | Retirar presentación del escalón obsoleto conservando derechos y flujo legado autorizado, sin anunciar WhatsApp como atención de planes nuevos. |
| CL-094 | MODIFICAR | A FAVOR | MODIFICAR | El canje ya debe estar ausente en tienda; retirar código/rutas solo si no hay uso legítimo ni derechos legados, preservar filas y testear compatibilidad. |
| CL-095 | A FAVOR | A FAVOR | MODIFICAR | Integrar Macros en acceso real sin aplanar cuotas y derechos independientes en un booleano. Eliminar contrato obsoleto solo tras probar que no tiene consumidores. |
| CL-096 | A FAVOR | A FAVOR | A FAVOR | Quitar una fila duplicada después de validar que la restante llega con lector y conserva la misma acción, sin permiso nuevo. |
| CL-097 | A FAVOR | A FAVOR | A FAVOR | Eliminar constante aparentemente muerta solo tras referencia estática/dinámica y tests; no alterar el historial ilimitado existente. |
| CL-098 | A FAVOR | A FAVOR | MODIFICAR | Detectar claves inservibles con excepciones de pluralización/dinámicas y primero a nivel de aviso; no borrar una versión traducida que aún se use. |
| CL-099 | MODIFICAR | A FAVOR | MODIFICAR | Confirmar migración de derechos legados, saldo, anuncios y restauración de compra en todas las rutas; luego simplificar importaciones. Sin borrar datos. |
| CL-100 | A FAVOR | A FAVOR | MODIFICAR | El modo inicial Simple solo para perfiles nuevos, selección persistente en Ajustes y ninguna modificación de una preferencia existente. |

## R2 · Respuestas completas de GPT a Claude

«ACEPTA» incorpora el hallazgo, incluido retirar las ideas en contra cuando corresponda; «CORRIGE» distingue el alcance, una decisión o una evidencia más reciente; «DEFIENDE» conserva solo la condición razonada y no confirma una tarea.

| ID | Hallazgo de Claude | Respuesta | Alcance actualizado |
|---|---|---|---|
| GPT-001 | A FAVOR | CORRIGE | QA-46 d87df923 ya pasó Registrar Normal y Muy grande, incluyendo Combos, Recientes, Crear receta y Deshacer. Cerrar ese caso, sin extender el PASA a oscuro o candidatas nuevas. |
| GPT-002 | YA EXISTE (`src/app/(tabs)/progress.tsx:208`) | ACEPTA | Días registrados y denominador ya existen; solo probar regresión si reaparece un error, no rehacer Progreso. |
| GPT-003 | A FAVOR | ACEPTA | Fecha no actual visible antes y después de guardar, probando que Deshacer actúa sobre ese día; Claude no localizó este aviso. |
| GPT-004 | YA EXISTE (`src/app/meal.tsx:237`) | ACEPTA | Retiro la suposición: editar usa el mismo ID. Sin otro atajo ni cambio de totales. |
| GPT-005 | MODIFICAR (añadir solo la porción) | ACEPTA | Añadir solo la porción a la confirmación existente; conservar Deshacer por ID y evitar otro sistema de avisos. |
| GPT-006 | YA EXISTE (`src/app/meal.tsx:147`) | ACEPTA | Guardar comida ya crea una copia editable. No duplicar el atajo; editar un combo existente es un caso distinto. |
| GPT-007 | YA EXISTE (`src/app/photo.tsx:287`) | ACEPTA | Previsualización IA ya permite editar y no suma antes de confirmar. Preservarla como regresión. |
| GPT-008 | MODIFICAR (solo el desglose en pantalla) | ACEPTA | Solo el desglose que devuelve el servidor, incluidos orígenes legados, sin inventar estados de análisis, caducidad ni periodicidad. |
| GPT-009 | YA EXISTE (`src/lib/search.ts:69`) | ACEPTA | Ya hay alias dominicanos; tratar nuevos homónimos como curaduría, no como buscador adicional. |
| GPT-010 | YA EXISTE (`src/lib/genericFoods.ts:169`) | ACEPTA | Ya hay medida y gramos por registro; agregar fuente solo a nuevas equivalencias verificadas. |
| GPT-011 | MODIFICAR (solo una etiqueta visible) | ACEPTA | Etiquetas de crudo/cocido donde la preparación esté identificada; no convertir alimentos ni crear otro catálogo. |
| GPT-012 | YA EXISTE (`src/app/voice.tsx:55`) | ACEPTA | La voz ya se confirma en tarjetas. CL-007 queda como reconocimiento dominicano, no como otra previsualización. |
| GPT-013 | YA EXISTE (`src/components/macros/UseAsGoal.tsx:30`) | ACEPTA | Confirmación y tope ya existen; QA-46 mostró efecto con 25 % en Equilibrado, no en todos los repartos. No cambiar cálculo. |
| GPT-014 | MODIFICAR (meta vigente por fecha, sin migrar) | ACEPTA | Guardar metas futuras con vigencia y prioridad baja; no calcular retroactivamente metas que no se registraron. |
| GPT-015 | YA EXISTE (`src/app/workout-map.tsx:29`) | ACEPTA | Mapa y lista ya son equivalentes. El recuento, foco y gestos físicos son pruebas, no otra lista. |
| GPT-016 | YA EXISTE (`src/components/Sw15ExerciseMedia.tsx:24`) | ACEPTA | Variantes y medios ya usan IDs canónicos; preservar caso de press plano/cerrado como regresión. |
| GPT-017 | MODIFICAR (rótulo, sin migración) | ACEPTA | Marcar «por lado» donde la variante lo sustente; no convertir series legadas. |
| GPT-018 | MODIFICAR (persistir el descanso) | ACEPTA | Persistir descanso/serie ante cierre del proceso, no ante mero bloqueo ni mantener proceso continuo. |
| GPT-019 | EN CONTRA | ACEPTA | Retiro del alcance inmediato. Solo reconsiderar sustituciones si Marcos define responsable y valida equivalencias por equipo y técnica. |
| GPT-020 | YA EXISTE (`src/lib/exerciseVideos.ts:35`) | ACEPTA | Ya hay aprobación y fallback; QA-46 reprodujo dos videos aprobados sin audio, no verificó el inventario entero ni tienda firmada. |
| GPT-021 | YA EXISTE (`src/app/records.tsx:197`) | CORRIGE | Récords ya edita series y Rutina no tiene el modo supuesto. El fallo real de F4 es el teclado que tapa repeticiones; derivar a GPT-085. |
| GPT-022 | YA EXISTE (`src/app/supplement.tsx:208`) | ACEPTA | El nivel por uso está implementado. Muestreo físico 46 no equivale a auditar todas las etiquetas, pero no se debe duplicar código. |
| GPT-023 | YA EXISTE (`src/lib/supplementsTaking.ts:76`) | ACEPTA | QA-46 confirmó DMAA y efedra. El bloqueo/retirada de marcas antiguas existen; verificar otras rutas y build firmado, no rehacer Lo tomo. |
| GPT-024 | EN CONTRA | ACEPTA | Retiro concentraciones por marca/envase: el catálogo editorial por ingrediente no debe acercarse a recomendar dosis específicas. |
| GPT-025 | YA EXISTE (`src/lib/supplements.ts:126`) | ACEPTA | Conservar checkedAt existente; cuatro estados nuevos no aportan. Error temporal no equivale a enlace roto ni a fecha renovada. |
| GPT-026 | YA EXISTE (`src/lib/supplementWording.ts:1`) | ACEPTA | Evidencia y precaución ya se prueban por separado. Muestreo físico 46 pasó; corregir solo un texto reproducido. |
| GPT-027 | MODIFICAR (pintar la fecha que ya existe) | ACEPTA | Mostrar solo fecha verificada si ya existe; organización y título están visibles. No actualizar fecha por bloqueo temporal. |
| GPT-028 | YA EXISTE (`src/app/my-supplements.tsx:72`) | ACEPTA | La exportación privada existente basta; no crear otra lista ni reactivar acciones de sustancias de riesgo. |
| GPT-029 | YA EXISTE (`src/app/weight.tsx:262`) | ACEPTA | Ya se evita mostrar tendencia sin datos suficientes. No abrir rediseño. |
| GPT-030 | YA EXISTE (`src/lib/progressPhotos.ts:13`) | CORRIGE | Lo existente es exportación individual sin metadatos, no una exportación comparativa. Retiro ese nuevo alcance; no inventar ficha de compartir. |
| GPT-031 | EN CONTRA | ACEPTA | Retiro texto libre sensible de Progreso por su coste de privacidad y utilidad marginal. |
| GPT-032 | YA EXISTE (`src/lib/units.ts:20`) | ACEPTA | El dato original ya es estable y solo cambia la conversión visible. Regresión de precisión, no migración. |
| GPT-033 | YA EXISTE (`src/app/consistency.tsx:61`) | ACEPTA | Ya se muestran días registrados y racha protegida. No añadir otro indicador ni exceptuar festivos sin validación. |
| GPT-034 | A FAVOR | ACEPTA | Incluir alcance/exclusiones por SKU en fichas en curso; no nueva pantalla ni precio manual. |
| GPT-035 | YA EXISTE (`src/app/intake.tsx:168`) | ACEPTA | Estados y fecha de formulario existen. El 46 solo vio preview de planes, sin confirmar pago ni entrega; mantener prueba real, no reconstrucción. |
| GPT-036 | YA EXISTE (`src/i18n/es.ts:3007`) | ACEPTA | No agregar ejemplos redundantes. Si hay ambigüedad de corte viernes/domingo o minuto exacto, confirmarla antes de publicar caso. |
| GPT-037 | YA EXISTE (`src/app/intake.tsx:27`) | ACEPTA | Recorrido y borrador de salud existen. La persistencia del chequeo semanal de GPT-044 es distinta. |
| GPT-038 | YA EXISTE (`src/app/plan-eligibility.tsx:143`) | ACEPTA | El cupo ya bloquea el pago; probar caso UI CL-070 y confirmar transacción real aparte. |
| GPT-039 | YA EXISTE (`src/app/guide.tsx:182`) | ACEPTA | Día relativo e inicio firmado existen. CL-001 solo es presentación si no duplica una tarjeta actual. |
| GPT-040 | YA EXISTE (`src/lib/guideExample.ts:17`) | ACEPTA | La semana 4 y su aprobación ya constan. No abrir trabajo de contenido, pero queda la validación de oferta en tienda. |
| GPT-041 | YA EXISTE (`src/app/my-plan.tsx:65`) | ACEPTA | Versión/fecha y lectura de anteriores existen. Retención y descarga efectiva podrán requerir un caso separado. |
| GPT-042 | EN CONTRA | ACEPTA | Retiro acuse de lectura: el chat ya permite dudas sin invasión adicional ni un falso consentimiento clínico. |
| GPT-043 | MODIFICAR (una línea más) | ACEPTA | Una línea ES/EN para historial, rutinas y anuncios según derecho; no prometer 30 días de chat mientras la política siga pendiente. |
| GPT-044 | A FAVOR | ACEPTA | Agregar recuperación en chequeo semanal, no duplicar borrador de salud. Probar pérdida de red con foto pendiente sin envío doble. |
| GPT-045 | MODIFICAR (usar la regla ya decidida) | CORRIGE | La candidata codifica un mes como cuatro semanas, pero ESTADO-CLAUDE vigente aún lo registra pendiente de Marcos. Mostrar ajuste y fin separados sin prometer equivalencia no confirmada ni ajuste en el vencimiento. |
| GPT-046 | YA EXISTE (`src/components/chatView.tsx:169`) | ACEPTA | Horario ya visible. No repetir bajo cada mensaje; comprobar horario RD y poder redactar fuera de atención. |
| GPT-047 | YA EXISTE (`src/lib/chatTextOutbox.ts:75`) | ACEPTA | Bandeja, reintento e indicadores ya existen. Conservar regresión con pérdida de conexión por cuenta. |
| GPT-048 | YA EXISTE (`src/app/checkin.tsx:317`) | CORRIGE | La previa de fotos existe en chequeo, no hay adjunto fotográfico en chat del cliente. Retiro extensión a chat; no prometer la función. |
| GPT-049 | YA EXISTE (`src/components/chatView.tsx:167`) | ACEPTA | Coaches ya aparecen por asignación con su título. Retiro aviso de traspaso no solicitado. |
| GPT-050 | YA EXISTE (`server/src/routes/chat.ts:449`) | ACEPTA | Notificación actual no contiene texto del chat. Mantener prueba de payload neutro, no construir otro sistema. |
| GPT-051 | YA EXISTE (`src/components/chatUnavailable.tsx:16`) | ACEPTA | El aviso de no disponibilidad ya aparece y WhatsApp de resumen es legado. No venderlo como seguimiento de planes nuevos. |
| GPT-052 | YA EXISTE (`coach-app/src/todoPlans.ts:33`) | ACEPTA | La cola existente ya cubre etapas y vencimientos. Motivos de chequeo pueden agregarse sin otra cola si se aprueban. |
| GPT-053 | MODIFICAR (filtrar por línea) | ACEPTA | Filtrar por línea y ocultar el bloque incompatible en Solo rutina/Solo dieta. No retocar planes históricos entregados. |
| GPT-054 | YA EXISTE (`coach-app/src/renderer/app.ts:1149`) | ACEPTA | Vista previa, validación y confirmación están en Central. No agregar otra aprobación. Probar destinatario y alcance si cambia. |
| GPT-055 | EN CONTRA | ACEPTA | Retiro bandeja de relevo inmediata; no diseñar accesos/cifrado de traspaso sin necesidad y autorización operativa. |
| GPT-056 | YA EXISTE (`coach-app/src/renderer/app.ts:1055`) | ACEPTA | Capacidad y ocupación ya tienen vista. Verificar valores vigentes sin repetir una tarjeta. |
| GPT-057 | YA EXISTE (`server/src/routes/chat.ts:29`) | ACEPTA | Identidad de plan, versión y replay implementados. Conservar prueba de confirmación perdida; no duplicar mecanismo. |
| GPT-058 | YA EXISTE (`coach-app/src/renderer/app.ts:928`) | ACEPTA | QA-46 simuló 4 normales, 5 con una «Prueba» y regreso a 4 al quitar el filtro. Confirmada UI de arnés, no servidor real. |
| GPT-059 | EN CONTRA | ACEPTA | Retiro tablero agregado por pocos casos e inferencias; la cuenta atrás ya atiende la necesidad actual. |
| GPT-060 | MODIFICAR (registro mínimo, sin pantalla) | ACEPTA | Registro mínimo de estados, actor, fecha y motivo cerrado, sin chat/recibos/pantalla adicional. |
| GPT-061 | YA EXISTE (`coach-app/src/renderer/style.css:57`) | ACEPTA | QA-46 vio panel de días redimensionado sin doble scroll en arnés. Zoom ampliado y compactar varios días no fueron acreditados ni son el mismo requisito. |
| GPT-062 | YA EXISTE (`src/lib/access.ts:7`) | ACEPTA | Suma de derechos existe. Expiración solapada, reinstalación y restauración todavía necesitan cuentas y prueba real de tiendas. |
| GPT-063 | YA EXISTE (`server/src/lib/planCapacity.ts:88`) | ACEPTA | Reserva atómica y caducidad están. Probar último cupo/cancelación/confirmación tardía; no rehacer el servicio. |
| GPT-064 | YA EXISTE (`server/src/lib/revenuecat.ts:418`) | ACEPTA | Dedupe e invalidación constan. Verificar contrato en sandbox antes de cobro; no inventar otra tabla. |
| GPT-065 | YA EXISTE (`server/src/routes/account.ts:241`) | ACEPTA | Borrado transaccional sin recibo ya programado. Queda probar familias de cuenta, revocación aplicable, copias y trazabilidad mínima real. |
| GPT-066 | A FAVOR | ACEPTA | Ensayar migraciones en copia con datos ficticios, IDs y recuentos; esta auditoría no autoriza producción. |
| GPT-067 | EN CONTRA | DEFIENDE | No rehacer Hoy, que ya funciona offline. Si se demuestra opacidad en una dependencia de Planes o IA, conservar solo observabilidad sin contenido del usuario; no abrir otro frente sin evidencia. |
| GPT-068 | A FAVOR | ACEPTA | Verifiqué ficha y paquete aún con Básico/Plus/Coach y 100 fotos. Actualizar antes de crear SKU; no prometer funciones que no estén en binario firmado. |
| GPT-069 | YA EXISTE (`src/components/PhotoPackCard.tsx:93`) | ACEPTA | El código ya utiliza precio de tienda. Pruebas pendientes de regiones y ausencia de fallback en binario firmado con cuentas habilitadas. |
| GPT-070 | YA EXISTE (`src/app/premium.tsx:105`) | ACEPTA | La UI ya muestra resultados. La restauración ZIP de QA-46 no sustituye reinstalación/restauración de compra en ambas tiendas. |
| GPT-071 | DUPLICADO DE GPT-068 | ACEPTA | Integrar dudas de 10/30 fotos, planes sin cuota de fotos y vigencia de Completa en GPT-068; no crear otro paquete. |
| GPT-072 | YA EXISTE (`src/config.ts:104`) | ACEPTA | Guardarraíles de demo/canje/RepDB existen; comprobar binario firmado y disponibilidad de biblioteca propia si se anuncia. |
| GPT-073 | MODIFICAR (dentro de la reescritura de GPT-068) | ACEPTA | Dentro de GPT-068, corregir notas existentes con rutas por fase para compra, restauración y borrado, sin claves o promesas futuras. |
| GPT-074 | DUPLICADO DE GPT-062 | ACEPTA | Caso de anuncios solapados se incorpora a GPT-062 y se retesta en tienda; no duplicar cálculo. |
| GPT-075 | MODIFICAR (completar §3.3 y pasarlo a §3.2 en la versión que encienda planes) | ACEPTA | Actualizar privacidad por fase con chequeo, herramientas, paquete y SKUs reales. No mover declaraciones a funciones activas antes del binario correcto. |
| GPT-076 | YA EXISTE (`src/app/coach-send.tsx:30`) | ACEPTA | La vista previa de WhatsApp y peso apagado existen de forma legada; no abrir un canal nuevo ni modificar consentimiento. |
| GPT-077 | YA EXISTE (`src/i18n/es.ts:1441`) | ACEPTA | Los textos distinguen copias, servidor y compras; verificar por plataforma y no equiparar desinstalar a borrar nube. |
| GPT-078 | YA EXISTE (`src/components/AccountCard.tsx:189`) | ACEPTA | Rutas de baja sin recibo ya existen. Probar cuenta sin compra y con compra, ruta web y revocación aplicable por separado. |
| GPT-079 | YA EXISTE (`src/app/photo.tsx:210`) | ACEPTA | Cámara en contexto, no al inicio; QA-46 no acredita la matriz completa de denegación/retirada. Mantener verificación, sin ampliar permisos. |
| GPT-080 | YA EXISTE (`server/src/lib/assistant.ts:4`) | CORRIGE | Ausencia de logs no equivale a que el asistente no reciba texto. Documentar alcance y ocultación best effort; hacer prueba sintética de logs, no negar procesamiento. |
| GPT-081 | YA EXISTE (`src/i18n/es.ts:1394`) | CORRIGE | Se informa qué excluye el respaldo y las fotos se manejan aparte. No afirmar ni construir un selector de fotos en el ZIP por esta fila. |
| GPT-082 | YA EXISTE (`server/src/pages/legal.ts:100`) | ACEPTA | Plazos por tipo ya aparecen. Comprobar plazos realmente aprobados para fotos, PDF y formulario dentro de GPT-075 sin tratar configuración como política. |
| GPT-083 | A FAVOR | ACEPTA | El 46 confirmó árbol de Registrar, no TalkBack activo. Mantener gestos físicos por todas las áreas habilitadas como pendientes. |
| GPT-084 | EN CONTRA | ACEPTA | Retiro ticket de color autónomo sin caso encontrado; incorporar inspección a GPT-083/GEM-080 y corregir solo si se reproduce. |
| GPT-085 | A FAVOR | CORRIGE | Registrar pasó Normal/Muy grande, pero F4 de Maestro falla por teclado sobre repeticiones. Priorizar defecto real y completar matriz de teclado, idioma y ancho. |
| GPT-086 | YA EXISTE (`src/data/own-exercises.json:17`) | ACEPTA | Las fichas traen pasos; revisar que el texto corresponda al medio aprobado en cada variante, no copiar otro guion ni prometer subtítulos. |
| GPT-087 | DUPLICADO DE GPT-083 | ACEPTA | Recuperar foco va en GPT-083. No separar otra auditoría manual. |
| GPT-088 | A FAVOR | CORRIGE | QA-46 fue sin reiniciar, PDF 3/3 y ZIP 2/2 sin cierre en operaciones; Maps cerró QA en fondo una vez. Medir memoria y recuperación de fondo sin negar los pases. |
| GPT-089 | YA EXISTE (`src/lib/heavyMedia.ts:73`) | ACEPTA | Ya hay control de medios y liberación de recursos. Medir con GPT-088 antes de rehacer; cierre de fondo no demuestra que sea por los videos. |
| GPT-090 | A FAVOR | ACEPTA | Pintar entradas antes que agregados. Velocidad y cifras al refrescar se prueban con historial grande sin romper registro o Deshacer. |
| GPT-091 | A FAVOR | ACEPTA | Estimar bytes y arranque frío frente a base. verify:store valida contenido, no tamaño ni velocidad. |
| GPT-092 | MODIFICAR (completar las fichas existentes) | ACEPTA | Completar receta/rendimiento, crudo-cocido y fuente en fichas existentes. CL-089 solo añade alimentos realmente nuevos. |
| GPT-093 | MODIFICAR (manifiesto con hash) | ACEPTA | Manifiesto identificable para medios nuevos sobre el guardarraíl vigente; incluir ID, hash, dictamen y fecha sin regenerar. |
| GPT-094 | MODIFICAR (acotar a los retos) | ACEPTA | Acotar sustitutos a ingredientes de difícil acceso de retos; recalcular y requerir aprobación antes de tocar menú entregado. |
| GPT-095 | MODIFICAR (esperar al PDF) | ACEPTA | Bloqueado hasta PDF y permiso de Marcos. Registrar autorización cuando llegue, no crear ficha todavía. |
| GPT-096 | A FAVOR | ACEPTA | Incluir revisión editorial móvil de las 12 fotos/las siguientes en el flujo GPT-093, sin duplicar generación o revisión. |
| GPT-097 | A FAVOR | ACEPTA | La paridad de claves no crea un glosario. Fijar nombres ES/EN y dejar barra y Registrar como están. |
| GPT-098 | A FAVOR | ACEPTA | Prueba general de promesas ES/EN con excepciones cuidadas y revisión humana; no depender de detecciones parciales. |
| GPT-099 | YA EXISTE (`src/i18n/es.ts:976`) | ACEPTA | Mensajes y reintentos ya existen. Corregir solo una cadena opaca reproducida manteniendo el borrador. |
| GPT-100 | A FAVOR | ACEPTA | Notas cortas por candidata con código, prueba y pendientes por ambiente; no decir «tienda lista» por pasar QA. |
