# R2 ampliada · DeepSeek

## Respuestas a los 100 veredictos de Claude

Fuente: auditorías ancladas a `8e5ac353`.

```text
DS-001 | ACEPTA | Existe; residual prueba de cada combinación según Claude ya en referencia.
DS-002 | ACEPTA | Existe; residual prueba de transiciones de estado y separación transacción/derecho.
DS-003 | ACEPTA | Existe y probado; no presentar unión de derechos como nueva.
DS-004 | ACEPTA | Existe; residual verificar inventario real de consolas cuando haya cuentas.
DS-005 | ACEPTA | Existe; compatibilidad conservada para datos de QA.
DS-006 | ACEPTA | Interruptores existen; falta documento de fases con marcha atrás por familia.
DS-007 | RETIRA | Precio visible es priceString de tienda; USD de referencia solo en vista previa.
DS-008 | RETIRA | PREVIEW_CONTENT null en tienda; no hay precio de ejemplo que corregir.
DS-009 | ACEPTA | Catálogo no declara tipo de tienda de los 10 planes; decidir antes de crear.
DS-010 | ACEPTA | Existe; ocultar no debe dejar inaccesible lo comprado, ya respetado.
DS-011 | ACEPTA | Existe; residual prueba en sandbox real cuando haya cuentas.
DS-012 | ACEPTA | Existe; una transacción conserva su primer dueño.
DS-013 | ACEPTA | Existe; bolsa «macros» única por cuenta con ON CONFLICT DO NOTHING.
DS-014 | ACEPTA | Existe; compra reembolsada no da bolsa y créditos dejan de contar.
DS-015 | RETIRA | Duplicado de GPT-062; solapamiento de compras sin anuncios ya cubierto.
DS-016 | RETIRA | Duplicado de GEM-065; copia local y restauración ya separadas.
DS-017 | ACEPTA | Existe; residual prueba con datos sintéticos, nunca reales.
DS-018 | ACEPTA | Existe; residual añadir caso pago cancelado y luego confirmado.
DS-019 | ACEPTA | Existe; compras por cliente solo lectura con marca de reembolso.
DS-020 | ACEPTA | Existe; renovar es recompra (renewal_of), sin suscripción automática.
DS-021 | RETIRA | Duplicado de GPT-064; purchase_key y revenuecat_events ya idempotentes.
DS-022 | ACEPTA | Servicios y créditos dependen del servidor; documentar frontera de confianza.
DS-023 | ACEPTA | Diario local y compras en servidor son dominios separados por diseño.
DS-024 | RETIRA | Diario no se sincroniza; no hay conflictos que resolver ni endpoint de diario.
DS-025 | ACEPTA | Existe validUntil firmado; no bloquear archivos ya descargados.
DS-026 | ACEPTA | Real: falta tabla de acciones de Central; insertar en misma operación del cambio.
DS-027 | RETIRA | Duplicado de GPT-058; compras de prueba ocultas y cupo no cuenta sandbox.
DS-028 | ACEPTA | Existe; reembolso conserva historial y el plan reembolsado sigue a la vista.
DS-029 | RETIRA | Feriados cuentan por decisión fija; calendario editable permitiría saltarlos.
DS-030 | ACEPTA | Existe; hora límite, plazo de entrega y vigencia firmada son cálculos distintos.
DS-031 | RETIRA | Duplicado de GPT-068; además referencia interna desfasada.
DS-032 | RETIRA | Duplicado de GEM-070; diario y fotos fuera de copia iCloud, WhatsApp opcional.
DS-033 | ACEPTA | Ruta existe; corregir texto legal desfasado que aún manda escribir por WhatsApp.
DS-034 | ACEPTA | Existe; residual prueba con clave real de Apple para revocación.
DS-035 | ACEPTA | Existe; consejo de reto a las 8:00 aprobado por Marcos, sin datos clínicos.
DS-036 | ACEPTA | Inventariar cada imagen y declararla en privacidad según destino real.
DS-037 | ACEPTA | ATT y anuncios no personalizados ya en código; falta declaración en consolas.
DS-038 | ACEPTA | plan_intakes sin plazo; fijar retención compatible con renovación que reutiliza formulario.
DS-039 | ACEPTA | Real: clave por coach en Central y filtro por plan_services.coach; requiere sí de Marcos.
DS-040 | ACEPTA | Existe; refunded y deleted son estados distintos.
DS-041 | RETIRA | Duplicado de GPT-035; plazo cuenta desde plan_intakes.created_at completo.
DS-042 | ACEPTA | Existe; confirmar con Marcos viernes noche y domingo que pasan a día natural.
DS-043 | ACEPTA | Mostrar duración antes de pagar; fecha final al activar, no antes.
DS-044 | ACEPTA | Sin ajuste intermedio en 1 mes; día 28 en 2 meses; 28 y 56 en 3 meses; 84 es final.
DS-045 | ACEPTA | Código ya cuenta 1 mes = 4 semanas; Marcos confirma y mostrar siempre «(4 semanas)».
DS-046 | ACEPTA | Existe; borrador del formulario no concede servicio y se borra al enviar.
DS-047 | ACEPTA | PDF se borra a los 90 días; conservar mientras servicio activo más 30 días de chat.
DS-048 | ACEPTA | Existe; pausa implementada (una vez, hasta 14 días) y publicada.
DS-049 | RETIRA | Duplicado de GPT-040; retos de 28 días ya en candidata.
DS-050 | ACEPTA | Existe; 128/242/280 solo en vista previa, sin «15 %» en textos.
DS-051 | ACEPTA | Existe; kind='plan' incluye Solo rutina y Solo dieta; reembolso cierra chat con gracia.
DS-052 | ACEPTA | Existe; texto 12 meses y audio 90 días; validar con abogado.
DS-053 | ACEPTA | Existe; chat apagado en tienda y servidor sin CHAT_ENABLED.
DS-054 | RETIRA | Duplicado de GPT-050; avisos neutros ya cubiertos.
DS-055 | RETIRA | Duplicado de DS-019; misma vista acotada sin recibos.
DS-056 | RETIRA | Duplicado de GPT-052; byUrgency ya ordena por plazo más antiguo.
DS-057 | ACEPTA | Existe; etiqueta de alcance y duración ya presente.
DS-058 | ACEPTA | Real: añadir grupo «Reembolsado» en Central; servidor ya aplica webhook.
DS-059 | RETIRA | Duplicado de DS-026; misma auditoría de cambios.
DS-060 | RETIRA | Duplicado de GPT-058; separación de pruebas ya hecha.
DS-061 | ACEPTA | Existe; vuelve a búsqueda con «Añadir otro» o «Listo». Anclaje 46 confirma PASA en ZTE.
DS-062 | ACEPTA | Existe selector de comida; no imponer recuerdo de 2 horas.
DS-063 | ACEPTA | Combos en ListHeaderComponent; anclaje 46 confirma PASA en ZTE con letra grande.
DS-064 | RETIRA | Existen bucle, combos, repetir ayer; multiselección añade complejidad a pantalla recién arreglada.
DS-065 | ACEPTA | Existe; cerveza a 12 fl oz, guineo «1 banana»; prueba alimento por alimento.
DS-066 | ACEPTA | Existe; «habichuela» prioriza guisadas, postre va aparte.
DS-067 | ACEPTA | Existe; desayuno solo propone desayunos, sin bloquear nada.
DS-068 | ACEPTA | Existe; mostrar redondea a 0,1 y valor guardado no se toca.
DS-069 | ACEPTA | Existe; «Usar como mi meta diaria» con confirmación y Deshacer.
DS-070 | ACEPTA | Real: línea «consumido / meta» en encabezado que se desplaza, nunca fija; oculta con hideNumbers.
DS-071 | ACEPTA | Candados de Macros Avanzada en curso; prueba de regresión sin pantalla bloqueada sin acción.
DS-072 | ACEPTA | Real: Macros y onboarding usan vocabularios distintos; unificar textos sin tocar factores.
DS-073 | ACEPTA | Real: «Sin color» da motivos útiles; convertir en línea breve, no tarjeta vacía.
DS-074 | ACEPTA | Real: «50%» y «3 %» conviven; un solo formateador ES/EN.
DS-075 | RETIRA | Choca con decisión: Rutina gratis sin tope mientras no existan programas; límite técnico 30, no 3.
DS-076 | RETIRA | Choca con decisión: presupone tope no aprobado.
DS-077 | RETIRA | Choca con decisión: presupone tope no aprobado.
DS-078 | RETIRA | Duplicado de GPT-023; sustancia de riesgo se quita, nunca se añade.
DS-079 | ACEPTA | Existe; RiskCard primero bajo el título, sin bloque fijo que oculte.
DS-080 | ACEPTA | Existe; fuentes solo nombre y URL; tipo fabricante apunta a DSLD, no a tienda.
DS-081 | RETIRA | Duplicado de GPT-027; checkedAt existe pero no se rellena ni muestra.
DS-082 | ACEPTA | Existe; SEARCH_SYNONYMS y aka cubren «ácido ascórbico» → vitamina C.
DS-083 | RETIRA | Duplicado de GPT-026; solo fuerte y moderada con detector de frases negativas.
DS-084 | ACEPTA | Existe; candado depende de access.macrosAdvanced, no de escalones.
DS-085 | ACEPTA | Real: exportación deja fuera fotos de progreso e historial de planes; añadir opcionales.
DS-086 | ACEPTA | Existe; foto IA no se guarda, progreso local, chequeo cifrado 90 días.
DS-087 | ACEPTA | Real: Hoy combina TuDiaCard, NutritionCard y «Tus comidas»; comparar rutas en anclaje 46.
DS-088 | ACEPTA | Existe; «Registrar» es pestaña directa de «5 + Más»; no duplicar botón.
DS-089 | ACEPTA | Borrador de plato y formulario ya se guardan; extender solo a receta o alimento propio.
DS-090 | ACEPTA | Existe scroll en toda la pantalla; anclaje 46 confirma PASA Normal y Muy grande. Unificar con GPT-001.
DS-091 | RETIRA | Duplicado de GPT-083; TalkBack manual en toda la app.
DS-092 | RETIRA | Duplicado de GPT-085; letra muy grande en toda la app.
DS-093 | RETIRA | Duplicado de GPT-088; memoria y arranque en ZTE.
DS-094 | ACEPTA | Existe FlatList virtualizada, initialNumToRender 12; medir primer toque.
DS-095 | ACEPTA | Existe windowSize y removeClippedSubviews; presupuesto por dispositivo, no número fijo.
DS-096 | ACEPTA | Existe horario en un solo lugar; queda prueba transversal.
DS-097 | RETIRA | Duplicado de GPT-098; textos ya dicen que no se garantizan resultados.
DS-098 | ACEPTA | Control editorial debe respetar versiones y no reabrir textos aprobados en rondas previas.
DS-099 | RETIRA | Duplicado de GPT-093; trazabilidad de fotos por ID.
DS-100 | ACEPTA | Matriz sintética debe declarar qué no prueba: tienda real, binario firmado, ZTE y TalkBack.
```

## 100 reevaluaciones CL

```text
CL-001 | MODIFICAR | Distinguir de retotips y GPT-039; confirmar por fecha/servicio e idempotencia; retirar si retotips ya lo cubre.
CL-002 | DUPLICADO DE DS-070 | Total en Registrar ya cubierto por DS-070 con línea adaptable, no franja fija.
CL-003 | MODIFICAR | Limitar cambio a gráfica de peso; verificar contrato gratuito por rango; no introducir candado de comida no aprobado.
CL-004 | MODIFICAR | Separar sonido/vibración como opción; cancelar aviso al saltar o cambiar de rutina; sin fondo continuo.
CL-005 | A FAVOR | Paso opcional con «Ahora no», horas editables, sin pedir permiso si no acepta.
CL-006 | MODIFICAR | Solicitar validación de mínimos y máximos a Marcos antes de sugerir; marcar cantidades orientativas.
CL-007 | MODIFICAR | Conservar modismos como texto y pedir confirmación de recipiente/gramos; sin equivalencia estándar.
CL-008 | A FAVOR | Combos estacionales con alimentos existentes; probar porciones, fuentes y destino a comida elegida.
CL-009 | DUPLICADO DE GPT-046 | Franja RD y mensaje fuera de horario se unifican con GPT-046; poder escribir sin repetir nota.
CL-010 | A FAVOR | Lista guiada diferencia respaldo, fotos, PDF y cuenta sin envío ni vinculación automática.
CL-011 | MODIFICAR | Reproducir en ZTE tras scroll y carga antes de atribuir a recorte o foco; Maestro es regresión complementaria.
CL-012 | DUPLICADO DE GPT-049 | Nombre y título de coach en hilo ya en GPT-049; no incluir nombre en aviso de pantalla bloqueada.
CL-013 | MODIFICAR | No convertir fechas especiales en consumo ficticio; definir descanso optativo; no recalcular histórico sin decisión.
CL-014 | A FAVOR | Probar con CL-069; excluir contenido de ejemplo del binario; precio devuelto por tienda.
CL-015 | MODIFICAR | Separar interruptores de chat, compra y micrófono; no activar micrófono en toda producción por una variable.
CL-016 | DUPLICADO DE GEM-036 | Filas desde servicio publicado y SKU canónico; diez productos visibles ya en GEM-036.
CL-017 | DUPLICADO DE GPT-063 | Liberar reserva al cancelar ya forma parte del control de cupo; incluir fallo y confirmación tardía.
CL-018 | MODIFICAR | Renovación manual solo con reglas y SKU validados; sin ventanas ±7/30 fijas; no equiparar mes a 28 días.
CL-019 | MODIFICAR | Recordatorio optativo y neutro tras fecha verificada; «Renovar» solo si hay ruta comprable autorizada.
CL-020 | MODIFICAR | Usar «Avisarme para volver a consultar» y hora RD solo si se elige; el lunes a las 9 no garantiza cupo.
CL-021 | A FAVOR | Cierre muestra días anotados y peso solo cuando exista; compartir opcional con vista previa; repetir no altera reto anterior.
CL-022 | DUPLICADO DE GEM-049 | Ficha estructurada por alcance ya en GEM-049; sumar exclusiones de fotos y beneficios sin precios estáticos.
CL-023 | DUPLICADO DE GPT-043 | GPT-043 ya explica datos, acceso temporal y derechos solapados; no describir chat no confirmado.
CL-024 | MODIFICAR | Describir alcance de lectura/escritura y plazo solo tras confirmar regla efectiva; 30→7 no está aprobado.
CL-025 | MODIFICAR | Publicar métodos alternos solo cuando Apple/Google confirmen disponibilidad en RD para el SKU.
CL-026 | MODIFICAR | Comprobar que no moleste en Hoy ni aparezca sin compra; definir «una sola» vs 30 días; respetar «No mostrar más».
CL-027 | MODIFICAR | Política versionada que distinga reembolso decidido por tienda, orientación del equipo y plazos legales por confirmar.
CL-028 | DUPLICADO DE GPT-070 | Sumar entrada desde Planes al mismo flujo; restaurar tienda no prueba recuperar plan de otra cuenta.
CL-029 | A FAVOR | IDs curados en editor aportan validación real sin impedir notas libres; probar retirada y versiones anteriores.
CL-030 | MODIFICAR | Señalar con texto/estado accesible, no solo rojo; distinguir ejercicio conocido sin video aprobado.
CL-031 | A FAVOR | Estimados por ingrediente, preparación y porción; si falta dato, subtotal incompleto, no cero.
CL-032 | MODIFICAR | Respetar 1/2/3 meses; conservar planes históricos de 16 semanas sin ofrecer nuevos.
CL-033 | A FAVOR | Clonar días/semanas en borrador con confirmación; sin copiar chequeos o identidades ajenas.
CL-034 | DUPLICADO DE GPT-053 | Plantilla por alcance de GPT-053 ya excluye dieta/rutina; no usar 4/8/12 como equivalencia comercial.
CL-035 | DUPLICADO DE GPT-052 | Añadir «chequeo por revisar» y «chequeo esperado no recibido» a cola canónica sin duplicar alertas.
CL-036 | MODIFICAR | Diferenciar respaldos de contenido y de llaves; confirmar esquema y recuperación en entorno ficticio.
CL-037 | MODIFICAR | Inventariar funciones web y uso legítimo antes de migrar; comparar paridad, roles, respaldo y reversión.
CL-038 | MODIFICAR | Bloqueo local con datos ocultos y verificación accesible; no fijar 10 minutos sin validar operación y recuperación.
CL-039 | MODIFICAR | Verificación por canal independiente aprobado y autenticado; no pedir secretos por WhatsApp; exigir coincidencia.
CL-040 | MODIFICAR | Reenvío manual tras verificar asignación, identidad, nueva llave y versión vigente; confirmar destino y evitar duplicados.
CL-041 | DUPLICADO DE DS-058 | Notificación neutral de Windows es presentación del mismo estado conciliado; sin prometer inmediatez.
CL-042 | A FAVOR | Cambio de nombre visible sin tocar ruta, llaves, identificador ni actualizaciones; comprobar que instalación anterior encuentra datos.
CL-043 | MODIFICAR | Medir con/sin congelar incluyendo volver, temporizador y sin pérdida de estado; no asumir que retener baja PSS.
CL-044 | A FAVOR | Índice ligero distinto de carga diferida de fotos; comprobar alias, búsqueda, fuentes y apertura offline.
CL-045 | MODIFICAR | Medir en equipos objetivo; probar reducción de movimiento como preferencia; evitar umbral rígido de 3 GB.
CL-046 | MODIFICAR | Medir tamaño real de descarga firmada por dispositivo; conservar fallback offline; no fijar 150 MB.
CL-047 | A FAVOR | Experimento acotado con caché y reversión; medir memoria y tiempos; imágenes privadas fuera del mismo caché.
CL-048 | MODIFICAR | Calibrar con varias corridas ZTE; distinguir PSS máximo, tendencia y cierres; 300 MB no es puerta validada.
CL-049 | A FAVOR | Acotar aria-live a estado/error; comprobar con lector Windows que no se vuelva a narrar ni silencie fallo.
CL-050 | A FAVOR | Conservar foco y posición al redibujar; al eliminar nodo devolverlo a acción vecina predecible, nunca a otro cliente.
CL-051 | A FAVOR | Etiquetas específicas por campo/día; comprobar teclado y lector en Central real.
CL-052 | A FAVOR | Migrar cadenas visibles ES/EN; linter distingue claves dinámicas, etiquetas accesibles y logs no visibles.
CL-053 | MODIFICAR | Resumen opcional del autor sujeto a misma privacidad y retención del audio; no transcribir ni enviar a terceros.
CL-054 | MODIFICAR | Comprobar soporte en versión de Central, orden de lectura, tablas y etiquetas en lectores reales.
CL-055 | MODIFICAR | No adoptar 12 meses sin decisión y revisión legal/operativa; definir retención por finalidad y renovación.
CL-056 | MODIFICAR | Redactar roles reales por coach, acceso mínimo y plazos efectivamente aprobados; revisión legal valida.
CL-057 | MODIFICAR | Confirmar controles reales de consola y ambiente; no prometer «apto para todos» por clasificación PG.
CL-058 | MODIFICAR | No cambiar manifiesto ni quitar ATT por bandera; comprobar binario firmado y conducta efectiva de SDK.
CL-059 | MODIFICAR | Aviso bilingüe solo donde exista grupo autorizado; no crear canal de seguimiento fuera del chat.
CL-060 | MODIFICAR | Edad mínima pendiente; validar decisión y revisión aplicable antes de bloquear compra; recopilar mínimo.
CL-061 | A FAVOR | Protección de vista reciente solo en fotos/chequeo; verificar captura, accesibilidad, vuelta y expiración.
CL-062 | MODIFICAR | Priorizar revisión por versión y soporte, no solo fecha del binario; aviso explica actualización sin bloquear cola.
CL-063 | MODIFICAR | Confirmar base, opciones de copia, cifrado, acceso y retención antes de fijar 30 días; restaurar solo en prueba.
CL-064 | MODIFICAR | Alertas con datos mínimos, umbrales y canal autorizado; probar con aviso ficticio sin datos de usuarios.
CL-065 | MODIFICAR | Recordatorio optativo y descartable, preferir Ajustes; fecha de exportación no confirma copia recuperable.
CL-066 | MODIFICAR | Exportación múltiple con selección y previsualización; sin metadatos innecesarios; respetar permisos y tamaño.
CL-067 | A FAVOR | CSV de peso y series opcional, en unidades y fechas claras con vista previa; sin notas ni datos de otro perfil.
CL-068 | A FAVOR | Controles CI por app, servidor, Central y paquete tienda; verificar qué está en pipeline real y evitar duplicar.
CL-069 | A FAVOR | Prueba simulada separada de CL-014: gating y navegación con preview apagado, precio real simulado.
CL-070 | A FAVOR | Lleno no abre pago, fallo explica reintento, libre no promete reserva; cubre servicio indisponible.
CL-071 | DUPLICADO DE GPT-001 | Maestro complementa GPT-001; incluir Recientes y tres controles; no sustituye prueba física.
CL-072 | A FAVOR | Flujos con datos sintéticos y resultado verificable de vuelta al diario/restauración; «Lo comí» sin duplicado.
CL-073 | MODIFICAR | Sandbox en ambas tiendas con cuentas; incluir segundo teléfono, reembolso, vigencia y anuncios solapados.
CL-074 | A FAVOR | Humo de Central con servicio simulado; borrar solo fixtures propias; validar borrador reabierto.
CL-075 | DUPLICADO DE GPT-083 | Añadir pantallas nuevas de cobro/aviso de cupo a TalkBack real de GPT-083 y escalas/teclado a GPT-085.
CL-076 | A FAVOR | Prueba independiente de evolución de respaldo por esquema publicado; datos ficticios, comparar recuentos y contenido.
CL-077 | A FAVOR | Extender guardarraíl del paquete para cadenas de ejemplo y preview; verificar contra export firmado de producción.
CL-078 | DUPLICADO DE GPT-073 | Ficha y notas reproducibles ya en GPT-073; catálogo por fase sin precios estáticos.
CL-079 | MODIFICAR | No ligar publicación a dominio no seleccionado sin evaluar beneficio; preparar compatibilidad, escritura segura y reversión.
CL-080 | MODIFICAR | Solo ruta controlada de prueba, aislada y marcada en notas; sin compra real ni pedido instantáneo a producción.
CL-081 | A FAVOR | Revisión editorial por cantidad, fuente y uso de las seis fichas antes de levantar «en revisión».
CL-082 | MODIFICAR | Medir catálogo real y acceso histórico; preferir agrupación neutra con búsqueda accesible; no ocultar 425 por cifra antigua.
CL-083 | DUPLICADO DE GEM-094 | Duración aprobada se corrige en misma revisión de copia/catálogo; no borrar planes antiguos.
CL-084 | DUPLICADO DE GPT-097 | Nomenclatura canónica ya en glosario ES/EN; conservar «Plan Glúteos» y «tu coach».
CL-085 | CHOCA CON DECISIÓN | Un mes no se ha equiparado a cuatro semanas; mostrar «1 mes» sin paréntesis; equivalencia a decisión posterior.
CL-086 | DUPLICADO DE GPT-098 | Afirmación de revisión nutricional sin evidencia pasa por mismo control editorial; ejemplo solo en fase de prueba.
CL-087 | A FAVOR | Etiqueta orientada a búsqueda sin siglas; conservar procedencia y atribución en detalle del alimento.
CL-088 | MODIFICAR | Excluir medidas confusas de la sugerencia por defecto, no de toda la base; preservar equivalencias y registros históricos.
CL-089 | A FAVOR | Curar recetas dominicanas nuevas con preparación, porción pesada y fuente; no inferir equivalencia entre variantes.
CL-090 | MODIFICAR | Ofrecer Carta y A4 según salida o selección, no por idioma; comparar saltos, orden y tablas antes de tocar archivo vigente.
CL-091 | A FAVOR | Jerga visible a lenguaje natural con pruebas ES/EN; no prometer menú alterno sin contenido confirmado.
CL-092 | DUPLICADO DE GPT-027 | Fecha de consulta y procedencia ya en GPT-027; script no renueva fecha de enlace bloqueado.
CL-093 | MODIFICAR | Retirar escalón comercial sin perder vínculos legados, beneficios ni resumen optativo activo.
CL-094 | MODIFICAR | Quitar rutas y canje tras inventariar dependencias y derechos concedidos; preservar historial y compatibilidad.
CL-095 | MODIFICAR | Unificar Macros con contrato real sin reducir a booleano que mezcle derechos; borrar solo tras probar no consumidores.
CL-096 | A FAVOR | Quitar duplicación tras verificar que la fila conservada abre la función y preserva enlace accesible.
CL-097 | A FAVOR | Eliminar constante solo si búsqueda de referencias, splits y pruebas confirman no uso; historial completo retenido.
CL-098 | MODIFICAR | Prueba de traducciones respeta claves dinámicas, pluralización y accesibilidad; empezar con aviso.
CL-099 | MODIFICAR | Compatibilidad de escalones antiguos es puerta con restauración, cuota y anuncios; retirar tras migración no destructiva.
CL-100 | MODIFICAR | Modo Sencillo por defecto solo en onboarding nuevo; no modificar a quien ya eligió otra vista.
```
