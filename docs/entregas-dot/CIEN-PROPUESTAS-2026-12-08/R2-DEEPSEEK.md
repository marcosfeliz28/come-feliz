# Ronda 2 · DeepSeek

## Respuestas completas a las objeciones

```text
DS-002 | ACEPTA | Separar estado de transacción (pago, reembolso) del estado del derecho (acceso, cuota, anuncios); el derecho puede sostenerse por varias compras. Nueva redacción: estado del derecho independiente del estado de cada transacción, con agregación por prestación.
DS-004 | ACEPTA | Catálogo exacto con 10 planes y herramientas y tipos aprobados; verificar inventario real de consolas, no asumir vacío.
DS-005 | ACEPTA | No crear escalones legados nuevos; preservar compatibilidad y no borrar registros si existen IDs antiguos.
DS-007 | RETIRA | Duplicado de GPT-069; canónica GPT-069.
DS-008 | RETIRA | Duplicado de GPT-069; criterio negativo ya cubierto en la canónica.
DS-010 | ACEPTA | Distinguir SKU no vendible, demo autorizada y derecho ya adquirido; ocultar compra inactiva no deja inaccesible contenido guardado.
DS-011 | ACEPTA | Ya en programación; añadir dos restauraciones en sandbox y reinstalación real cuando haya cuentas, además de prueba sintética.
DS-014 | ACEPTA | No fijar reembolso de cuota sin decisión; modelar consumido, reservado y saldo de compra reembolsada sin tocar otras compras ni historial.
DS-015 | RETIRA | Duplicado de GPT-062; canónica GPT-062.
DS-016 | RETIRA | Duplicado de GEM-065; canónica GEM-065 con criterio de no presentar restauración de copia como evidencia de tienda.
DS-019 | ACEPTA | Mostrar solo estado conciliado pertinente al servicio, sin recibos ni facturación; no listar compras de herramientas como atención obligatoria.
DS-021 | RETIRA | Duplicado de GPT-064; canónica GPT-064 con validación de un solo servicio generado.
DS-022 | ACEPTA | Autenticidad en servidor para nuevos derechos y cuotas; sin red no revocar acceso verificado, historial ni datos locales por defecto.
DS-024 | ACEPTA | Resolver con versión/fecha por campo y acción explícita de usuario; ante conflicto conservar ambos valores o borrador, sin exportar automáticamente.
DS-025 | ACEPTA | Limitar verificación offline a nuevas operaciones restringidas; no bloquear archivos ya descargados ni historial. Definir qué se valida sin red.
DS-026 | RETIRA | Duplicado de GPT-060; canónica GPT-060.
DS-027 | RETIRA | Duplicado de GPT-058; canónica GPT-058 con filtro a ese mismo caso.
DS-028 | ACEPTA | Probar historial personal y exportación conservados tras caducidad/reembolso; respetar borrado y distinguir acceso vigente de historial.
DS-029 | ACEPTA | Feriados cuentan; no usar calendario editable para excluirlos. Probar horario RD y martes feriado incluido sin listas externas.
DS-031 | RETIRA | Duplicado de GPT-068; canónica GPT-068.
DS-032 | RETIRA | Duplicado de GEM-070; canónica GEM-070.
DS-033 | ACEPTA | Ampliar prueba a cuentas gratis y de pago sin exigir recibo; conservar trazabilidad mínima de solicitud, no confundir con reembolso.
DS-034 | ACEPTA | No basta lenguaje condicional: confirmar revocación cuando aplique antes de darla por hecha; registrar pendiente en build sin verificación real.
DS-035 | RETIRA | Duplicado de GPT-050; canónica GPT-050 incluyendo avisos desencadenados por sistema.
DS-036 | ACEPTA | Inventariar tipo de foto, derivación, destino y retención; no declarar todas las imágenes como salud sin comprobar flujo efectivo.
DS-038 | RETIRA | Duplicado de GPT-082; canónica GPT-082 con foto, PDF y formulario.
DS-039 | ACEPTA | Aceptar solo si el servicio verifica asignación/rol y traspaso; foco en datos ficticios y protección defensiva, no en menús de Central.
DS-041 | RETIRA | Duplicado de GPT-035; canónica GPT-035.
DS-042 | ACEPTA | Hora límite 18:00 RD aprobada; confirmar tratamiento exacto del minuto, sábado y domingo antes de afirmar fecha de arranque para todos.
DS-043 | ACEPTA | No prometer fecha exacta si el cliente no inicia el plan o no hay regla mes-calendario; mostrar estimada y confirmar al activar.
DS-044 | ACEPTA | Solo ajustes antes del vencimiento; no prometer 28/56/84 como hitos universales; el día final no es ajuste adicional.
DS-046 | ACEPTA | Distinguir borrador del formulario, estado del plan y subida de foto pendiente; recuperación no otorga servicio sin confirmar compra.
DS-049 | RETIRA | Duplicado de GPT-040; canónica GPT-040.
DS-050 | ACEPTA | No recalcular Glúteos como porcentaje: registrar SKU con referencias 128/242/280 USD y mostrar importe localizado de tienda.
DS-051 | ACEPTA | Separar ámbitos chat/historial/envío: no cerrar lectura de datos conservados ni otros planes válidos por reembolso de una sola compra.
DS-054 | RETIRA | Duplicado de GPT-050; canónica GPT-050 incluyendo avisos de sistema.
DS-055 | RETIRA | Duplicado de DS-019; canónica DS-019.
DS-056 | RETIRA | Duplicado de GPT-052; canónica GPT-052.
DS-058 | ACEPTA | Mostrar reembolso confirmado o pendiente cuando llega señal verificada; no exigir «al instante» sin garantía del proveedor; no mostrar recibos.
DS-059 | RETIRA | Duplicado de GPT-060; canónica GPT-060.
DS-060 | RETIRA | Duplicado de GPT-058; canónica GPT-058.
DS-061 | ACEPTA | GPT y Gemini: reproducir primero en candidata-14, probar bucle de tres alimentos antes de cambiar destino; no romper Hoy/Deshacer; verificar solución real en ZTE.
DS-062 | ACEPTA | Selector explícito sí; si hay recuerdo temporal, indicar destino en pantalla y reiniciarlo con contexto/fecha, no imponer dos horas por defecto.
DS-063 | ACEPTA | GPT y Gemini: combos ya existen; asegurar alcance en área desplazable con texto grande; conservar aparte solo edición/duplicado si no existe.
DS-065 | ACEPTA | Medida doméstica preferida solo con equivalencia verificada por alimento/preparación; no asumir etiqueta uniforme ni que toda porción proviene de USDA.
DS-066 | ACEPTA | Usar consultas de prueba y curación local; no promover «guisadas antes que dulce» ante coincidencia textual exacta o evidencia insuficiente.
DS-067 | ACEPTA | Usar sugerencia por hora ya aprobada sin bloquear otras comidas; si falta recomendación, ofrecer ver todas en lugar de imponer filtro.
DS-068 | ACEPTA | Usar formato localizado que quite decimales innecesarios; no redondear a entero una medida significativa ni modificar el valor guardado.
DS-069 | ACEPTA | Identificar si ya existe uso de meta, añadir confirmación/deshacer si falta y mantener histórico versionado con fecha efectiva.
DS-070 | ACEPTA | Total al registrar es útil, pero no fijar barra permanente que reabra fallo de espacio; probar controles visibles con letra muy grande.
DS-071 | ACEPTA | La síntesis informa que ya se oculta mientras no sea comprable; convertir en prueba de regresión, no en paquete nuevo.
DS-072 | ACEPTA | Unificar vocabulario y defaults aprobados entre onboarding y Macros, verificar objetivo editable y unidades; no cambiar cálculo por copiar preset.
DS-075 | RETIRA | Choca con decisión: Rutina se mantiene gratis sin tope mientras no existan programas; el límite de tres no está aprobado.
DS-076 | RETIRA | Choca con decisión: la excepción presupone cupo no aprobado; probar acceso a rutina de plan sin introducir límite.
DS-077 | RETIRA | Choca con decisión: no desplegar aviso ni restricción de tope no aprobado.
DS-078 | RETIRA | Duplicado de GPT-023; canónica GPT-023.
DS-079 | ACEPTA | Aviso de seguridad no médico, legible junto al título; no transformar «sin scroll» en bloque fijo que oculte la ficha.
DS-081 | RETIRA | Duplicado de GPT-027; canónica GPT-027; no actualizar checkedAt por intento fallido.
DS-083 | RETIRA | Duplicado de GPT-026; canónica GPT-026 con GEM-022.
DS-084 | ACEPTA | Aplicar candado al derecho correspondiente, con texto de qué desbloquea y acceso a histórico; no habilitar Rutina Avanzada antes de programas.
DS-085 | ACEPTA | Ofrecer exportación selectiva con vista previa y fotos optativas, sin compra y sin envío de identidad o información al abrirla.
DS-087 | ACEPTA | Evitar listas duplicadas sin borrar accesos que Hoy/Registrar resuelven; comparar recorridos y no rediseñar la barra.
DS-088 | ACEPTA | Verificar acceso Registrar que ya existe en barra y Hoy; probar un toque si procede, sin agregar botón duplicado.
DS-090 | ACEPTA | GPT y Gemini: ya corregido en código en candidata-14; unificar con gate de GPT-001 y no volver a encargar implementación como si faltara; falta prueba física ZTE.
DS-091 | ACEPTA | GPT y Gemini: probar TalkBack manualmente en toda la app, más allá de Macros y Suplementos; no basta informe del árbol accesible.
DS-092 | ACEPTA | GPT y Gemini: matriz manual de letra muy grande en ZTE, teclado y anchos reducidos, sin reducir tamaño tipográfico; incluir scroll y foco.
DS-093 | ACEPTA | GPT y Gemini: ampliar métricas en ZTE más allá del 8 PASA/1 FALLA/1 no comprobado de candidata 11; documentar PSS y tiempo por ciclo.
DS-095 | ACEPTA | Definir presupuesto por dispositivo y caché, no número universal de imágenes; comprobar scroll fluido y disponibilidad de activos retenidos.
DS-097 | RETIRA | Duplicado de GPT-098; canónica GPT-098.
DS-098 | ACEPTA | GPT y Gemini: gate editorial respeta versiones y retiene borradores; contrastar textos validados en ronda 2 sin reabrir correcciones cerradas sin evidencia.
DS-099 | ACEPTA | GPT y Gemini: integrar reemplazos fotográficos candidatos en app y probarlos sin regenerarlos; GPT-093 cubre evidencia visual; no integrar solo por existir.
DS-100 | ACEPTA | La matriz sintética debe especificar qué no prueba: binario firmado/tienda real, ZTE, TalkBack, fotos y cierre de cuenta en entorno real.
```

## 200 reevaluaciones cruzadas

```text
GPT-001 | A FAVOR | Aceptada con ZTE físico y versión; escritorio complementario; registrar pendiente si falta.
GPT-002 | A FAVOR | Evita inferir ayuno y sesgar promedios del historial.
GPT-003 | A FAVOR | Previene guardar en fecha equivocada por cambio de medianoche.
GPT-004 | A FAVOR | Evita duplicados al volver al catálogo a corregir.
GPT-005 | A FAVOR | Evita deshacer el registro equivocado tras dos guardados.
GPT-006 | A FAVOR | Acelera repetir comidas sin alterar el día original.
GPT-007 | A FAVOR | Evita sumar estimación IA no confirmada al diario.
GPT-008 | A FAVOR | Aclara saldo entre compras, paquete y plan sin mezclar.
GPT-009 | A FAVOR | Mejora búsqueda sin confundir yuca, yautía y ñame.
GPT-010 | A FAVOR | Evita inventar equivalencias cuando falta peso verificado.
GPT-011 | A FAVOR | El agua absorbida altera totales por 100 g.
GPT-012 | A FAVOR | Decimales y unidades importan más que el nombre.
GPT-013 | A FAVOR | Transparencia sobre grasa opcional y tope aprobado.
GPT-014 | A FAVOR | Cambios de meta no deben alterar histórico ya cerrado.
GPT-015 | A FAVOR | Mapa visual no es único selector accesible.
GPT-016 | A FAVOR | Evita confundir press plano con press cerrado.
GPT-017 | A FAVOR | Misma cifra puede significar cosas distintas.
GPT-018 | A FAVOR | Cerrar pantalla no debe reiniciar contadores.
GPT-019 | A FAVOR | Rutina de casa no siempre tiene equipo original.
GPT-020 | A FAVOR | Resolución no garantiza ejecución ni variante correcta.
GPT-021 | A FAVOR | Corregir digitación no debe obligar a cambiar modo.
GPT-022 | A FAVOR | Nivel general puede leerse como aprobación universal.
GPT-023 | A FAVOR | Ocultar botón no basta si hay ruta alterna.
GPT-024 | A FAVOR | Concentraciones distintas entre marcas no se extrapolan.
GPT-025 | A FAVOR | Enlace caído no invalida contenido automáticamente.
GPT-026 | A FAVOR | Linter debe distinguir evidencia de aviso de seguridad.
GPT-027 | A FAVOR | Sigla sola no explica origen de la ficha.
GPT-028 | A FAVOR | Útil para conversar con profesional sin regalar datos.
GPT-029 | A FAVOR | Una sola medición no sostiene una tendencia.
GPT-030 | A FAVOR | Comparar puede revelar más de lo esperado.
GPT-031 | A FAVOR | Viaje o equipo aclaran fluctuaciones sin diagnosticar.
GPT-032 | A FAVOR | Redondeos repetidos introducen deriva acumulada.
GPT-033 | A FAVOR | Un día ausente no invalida los demás.
GPT-034 | A FAVOR | Nombre correcto no garantiza entender alcance.
GPT-035 | A FAVOR | Pagar no implica formulario completo para arranque.
GPT-036 | A FAVOR | 18:00, fin de semana y feriado se interpretan mal.
GPT-037 | A FAVOR | Error de objetivo o disponibilidad genera idas y vueltas.
GPT-038 | A FAVOR | Cobrar sin capacidad compromete el plazo prometido.
GPT-039 | A FAVOR | Inicio puede desplazarse respecto a la compra.
GPT-040 | A FAVOR | 28 números no garantizan 28 días útiles.
GPT-041 | A FAVOR | Archivo viejo puede parecer pauta activa.
GPT-042 | A FAVOR | Coach necesita saber llegada, no ejecución.
GPT-043 | A FAVOR | Fin de beneficio no es borrado de historial.
GPT-044 | A FAVOR | Recapturar respuestas duplica trabajo y desalienta.
GPT-045 | A FAVOR | Plan que vence el día del ciclo no suma ajuste.
GPT-046 | A FAVOR | Puede enviar aunque no se conteste de inmediato.
GPT-047 | A FAVOR | Estados similares producen mensajes duplicados.
GPT-048 | A FAVOR | Selección errónea expone material personal.
GPT-049 | A FAVOR | Traspaso legítimo desconcierta sin aviso visible.
GPT-050 | A FAVOR | Pantalla bloqueada no debe revelar motivo del mensaje.
GPT-051 | A FAVOR | Ficha puede sugerir atención ya activa.
GPT-052 | A FAVOR | Color no explica qué debe hacer la coach.
GPT-053 | A FAVOR | Confundir Solo dieta con plan completo genera retrabajo.
GPT-054 | A FAVOR | PDF y ficha deben coincidir en destinatario y alcance.
GPT-055 | A FAVOR | Ausencia temporal no debe perder contexto operativo.
GPT-056 | A FAVOR | Equipo necesita actuar antes de llenar cupo.
GPT-057 | A FAVOR | Aceptada idempotencia en servidor y confirmación tras reconectar; probar confirmación perdida.
GPT-058 | A FAVOR | Confundir sandbox con producción afecta trabajo de coaches.
GPT-059 | A FAVOR | Mejora capacidad sin leer fichas individuales.
GPT-060 | A FAVOR | Modificación tras entregar debe poder explicarse.
GPT-061 | A FAVOR | Aceptada medición en Central real con zoom Windows y plantilla de 7 días.
GPT-062 | A FAVOR | Vencer plan no debe revocar compra propia.
GPT-063 | A FAVOR | Dos compras simultáneas pueden superar límite.
GPT-064 | A FAVOR | Reintentos esperables no deben mover saldo dos veces.
GPT-065 | A FAVOR | Baja puede quedar a medias pese a confirmación visible.
GPT-066 | A FAVOR | Esquema nuevo no debe perder registros ni derechos.
GPT-067 | A FAVOR | Caída de fotos no debe tumbar Hoy.
GPT-068 | A FAVOR | Borrador de ficha puede enumerar capacidades de QA.
GPT-069 | A FAVOR | Precio manual puede no coincidir con moneda o impuestos.
GPT-070 | A FAVOR | Restaurar app o ZIP no es restaurar derechos.
GPT-071 | A FAVOR | Plan activo incluye Completa pero no fotos IA.
GPT-072 | A FAVOR | Datos ficticios pueden parecer producto disponible.
GPT-073 | A FAVOR | Revisor externo debe ubicar flujos sin instrucciones privadas.
GPT-074 | A FAVOR | Usuario puede conservar derechos independientes al vencer plan.
GPT-075 | A FAVOR | Integraciones apagadas no son flujos activos.
GPT-076 | A FAVOR | Nombre y métricas no deben salir sin intención.
GPT-077 | A FAVOR | Tres botones tienen efectos distintos y copias del sistema.
GPT-078 | A FAVOR | Compra no debe bloquear trámite de borrado.
GPT-079 | A FAVOR | Pedir cámara fuera de contexto genera incertidumbre.
GPT-080 | A FAVOR | Diagnosticar uso no requiere conservar material del usuario.
GPT-081 | A FAVOR | Persona debe saber qué contiene respaldo antes de moverlo.
GPT-082 | A FAVOR | «Todo se borra» es engañoso con distintos almacenamientos.
GPT-083 | A FAVOR | Aceptada TalkBack manual en toda la app, no solo Macros/Suplementos.
GPT-084 | A FAVOR | Rojo o verde no dice qué hacer a todos.
GPT-085 | A FAVOR | Teclado y letra compiten por espacio en equipos pequeños.
GPT-086 | A FAVOR | Video sin audio o vista limitada aún debe enseñar técnica.
GPT-087 | A FAVOR | Volver al inicio de lista obliga a repetir lectura.
GPT-088 | A FAVOR | Reinicio no cubre desgaste durante sesión real.
GPT-089 | A FAVOR | Galería no precisa decodificar todos los medios a la vez.
GPT-090 | A FAVOR | Diario debe abrir incluso con historial largo.
GPT-091 | A FAVOR | APK puede engordar sin nota por medios o dependencias.
GPT-092 | A FAVOR | Nombre regional no define porción ni calorías.
GPT-093 | A FAVOR | Nombre de archivo no prueba técnica ni derechos.
GPT-094 | A FAVOR | Usuario puede no tener ingrediente y sustituir mal.
GPT-095 | A FAVOR | Biblioteca de PDFs requiere trazabilidad y reglas visibles.
GPT-096 | A FAVOR | Plato reconocible a 1024 px se confunde a 64 px.
GPT-097 | A FAVOR | «Restaurar» puede nombrar acciones distintas según pantalla.
GPT-098 | A FAVOR | Término fuera de lugar cambia la promesa comercial.
GPT-099 | A FAVOR | Usuario necesita saber si esperar, reintentar o corregir.
GPT-100 | A FAVOR | Entrega a QA no equivale a salida en tienda.
GEM-001 | A FAVOR | Medir a 320/360 dp con letra grande sin fijar altura del diario.
GEM-002 | A FAVOR | Comparar Hoy actual vs reordenado con dos tareas cronometradas.
GEM-003 | A FAVOR | Evita anotar alimento en comida equivocada por hora.
GEM-004 | A FAVOR | Distinguir desconocido, cero y día vacío sin alterar subtotales.
GEM-005 | A FAVOR | Campos desmarcados por defecto y confirmación explícita.
GEM-006 | A FAVOR | Banner opcional y descartable sin restar espacio a Registrar.
GEM-007 | A FAVOR | Verificar acceso actual al historial antes de añadir otro.
GEM-008 | DUPLICADO DE GPT-010 | Prioridad en búsqueda subsumida en la canónica.
GEM-009 | A FAVOR | Diferencias con precio de tienda y sin CTA inactivo.
GEM-010 | DUPLICADO DE GPT-008 | Contador subsumido en origen y estados de créditos.
GEM-011 | A FAVOR | Ofrecer 30 fotos (4,99) al agotar sin bloquear registro.
GEM-012 | A FAVOR | Explicar cálculo sobre masa magra con grasa opcional y tope.
GEM-013 | A FAVOR | Usar presets del onboarding sin alterar fórmula.
GEM-014 | A FAVOR | Reduce errores de registro antes de sumar al día.
GEM-015 | A FAVOR | Verificar 88 ejercicios y videos en binario firmado.
GEM-016 | A FAVOR | Respeta decisión de mantener Rutina gratis antes.
GEM-017 | A FAVOR | Separar mapa/lista, series y récords con retorno al filtro.
GEM-018 | DUPLICADO DE GPT-072 | Exclusión de RepDB cubierta en binario firmado.
GEM-019 | A FAVOR | Comparar récords solo con misma variante, unidad y métrica.
GEM-020 | A FAVOR | Cambio de plan no debe borrar historial de entrenamiento.
GEM-021 | EN CONTRA | Reservar espacio vacío sin programas aprobados no procede.
GEM-022 | DUPLICADO DE GPT-026 | Control de etiquetas negativas preservando avisos.
GEM-023 | DUPLICADO DE GPT-023 | Bloqueo de «Lo tomo» y conservación de historial.
GEM-024 | A FAVOR | Bloques adaptables a letra grande con límites y avisos.
GEM-025 | A FAVOR | Literal «Coach de fitness y de transformación» preservando avisos.
GEM-026 | A FAVOR | Acelera encontrar opciones con respaldo fuerte o moderado.
GEM-027 | A FAVOR | Alinear campos y referencias ES/EN validando fuentes.
GEM-028 | A FAVOR | Actualizaciones no deben perder referencias guardadas.
GEM-029 | A FAVOR | Tendencia solo con datos suficientes y privacidad cuidada.
GEM-030 | A FAVOR | Terminar ciclo no debe sentirse como perder progreso.
GEM-031 | A FAVOR | Fotos opcionales por ángulo con borrador e idempotencia.
GEM-032 | DUPLICADO DE GPT-098 | Revisión de tarjetas contra promesas médicas.
GEM-033 | A FAVOR | Evita contaminar métricas personales o revisiones.
GEM-034 | A FAVOR | Exportación voluntaria con vista previa y exclusión por defecto.
GEM-035 | A FAVOR | Tarjetas por duración; 30 USD referencia, no precio manual.
GEM-036 | A FAVOR | 10 productos con duración exacta sin añadir otras.
GEM-037 | CHOCA CON DECISIÓN | Glúteos tiene tarifas aprobadas 128/242/280 USD.
GEM-038 | A FAVOR | Corte 18:00 RD y 2 días laborables tras pago y formulario.
GEM-039 | A FAVOR | Aclara cómputo de entrega en festivos entre semana.
GEM-040 | A FAVOR | Ajuste 28 días sin equiparar mes a 28 ni confundir vencimiento.
GEM-041 | DUPLICADO DE GPT-034 | Distinción de alcance Solo rutina/Solo dieta.
GEM-042 | A FAVOR | Mantiene seguimiento dentro del entorno sin canales paralelos.
GEM-043 | DUPLICADO DE GPT-046 | Horario RD y escritura fuera de horario.
GEM-044 | A FAVOR | Coach asignada y horario sin prometer hora exacta.
GEM-045 | A FAVOR | Adjuntos de chequeo y chat con vista previa y sin duplicados.
GEM-046 | A FAVOR | Consulta según retención respetando siempre el borrado.
GEM-047 | DUPLICADO DE GPT-098 | Control de plantillas sin promesas médicas.
GEM-048 | DUPLICADO DE GPT-052 | Cola de Central con urgencia y próxima acción.
GEM-049 | A FAVOR | Evita preparar plan o formato equivocado por cliente.
GEM-050 | A FAVOR | Hitos de 28 días y vencimiento sin ajustes extra.
GEM-051 | DUPLICADO DE GPT-058 | Separación de datos de prueba.
GEM-052 | A FAVOR | Control de acceso por coach asignada en servidor y relevos.
GEM-053 | A FAVOR | Separar plan y compras propias; fotos fuera del plan.
GEM-054 | DUPLICADO DE GPT-054 | Validación de PDF, destinatario y versión.
GEM-055 | A FAVOR | Cálculo en servicio con feriados L–V y corte 18:00.
GEM-056 | A FAVOR | Idempotencia específica por compra, entrega y subida.
GEM-057 | DUPLICADO DE GPT-060 | Auditoría de cambios sin chat ni recibos.
GEM-058 | A FAVOR | Evita cruces entre usuarios y planes distintos.
GEM-059 | A FAVOR | Cuotas 10/30 por compra con atomicidad, sin caducidad inventada.
GEM-060 | A FAVOR | Auditar cobertura sintética con puertas separadas.
GEM-061 | DUPLICADO DE GPT-067 | Degradación por dependencia conservando lectura local.
GEM-062 | A FAVOR | Cobro solo en app con producción apagada.
GEM-063 | A FAVOR | Alinear SKU, duración, referencia y moneda de tienda.
GEM-064 | DUPLICADO DE GPT-070 | Restaurar compras y estados de resultado.
GEM-065 | DUPLICADO DE GPT-077 | Copia local vs restauración de compras.
GEM-066 | DUPLICADO DE GPT-068 | Contraste de textos y capturas con binario.
GEM-067 | A FAVOR | Evita cobros accidentales antes de tener cuentas listas.
GEM-068 | DUPLICADO DE GPT-073 | Documentación reproducible de revisión por fase.
GEM-069 | DUPLICADO DE GPT-075 | Alineación de avisos y funciones activas.
GEM-070 | A FAVOR | Textos separados para copia del sistema y WhatsApp opcional.
GEM-071 | A FAVOR | Probar borrado en cuenta gratuita y de pago sin recibo.
GEM-072 | DUPLICADO DE GPT-050 | Notificaciones neutras sin datos clínicos.
GEM-073 | A FAVOR | Inventariar finalidad, destino y retención por tipo de foto.
GEM-074 | A FAVOR | Preservación transversal de datos y compras.
GEM-075 | A FAVOR | Separar permisos nativos y consentimientos por función.
GEM-076 | DUPLICADO DE GPT-083 | TalkBack manual en toda la app.
GEM-077 | A FAVOR | Gate de candidata-14 en prueba 46 con letra normal y grande.
GEM-078 | DUPLICADO DE GPT-085 | Letra grande, teclado, anchos e idiomas.
GEM-079 | A FAVOR | Coherencia ES/EN incluyendo errores y expansión.
GEM-080 | A FAVOR | Facilita tocar botones en movimiento o poca luz.
GEM-081 | A FAVOR | Etiquetas accesibles en controles y fotos informativas.
GEM-082 | DUPLICADO DE GPT-088 | Medición de memoria en ZTE tras ciclos repetidos.
GEM-083 | A FAVOR | Separar listas de decodificación de medios.
GEM-084 | A FAVOR | Separar estado tras reinicio de sesión prolongada.
GEM-085 | A FAVOR | Reduce almacenamiento y memoria en dispositivos básicos.
GEM-086 | A FAVOR | Catálogos amplios provocan tirones al buscar o desplazar.
GEM-087 | A FAVOR | Presupuesto y dispersión en CI como humo; no sustituye ZTE.
GEM-088 | A FAVOR | Tono natural mejora cercanía con público dominicano.
GEM-089 | DUPLICADO DE GPT-098 | Revisión editorial ES/EN sin promesas médicas.
GEM-090 | A FAVOR | Ayuda a nuevos usuarios sin saturar la interfaz.
GEM-091 | A FAVOR | Aclarar 28 días y alcance frente a planes mensuales.
GEM-092 | A FAVOR | Validar borradores contra variante firmada.
GEM-093 | A FAVOR | Muestra cómo aprovechar seguimiento dentro de ventana RD.
GEM-094 | A FAVOR | Alinear precios, duraciones y plazos sin forzar mes a 28.
GEM-095 | DUPLICADO DE GPT-097 | Glosario bilingüe de nombres y acciones.
GEM-096 | A FAVOR | Confirmaciones claras con Deshacer de alcance exacto.
GEM-097 | DUPLICADO DE GPT-099 | Errores sin códigos internos preservando borradores.
GEM-098 | DUPLICADO DE GPT-098 | Detección de promesas médicas y atención 24/7.
GEM-099 | A FAVOR | Mantiene coherencia redaccional en futuras entregas y revisiones.
GEM-100 | DUPLICADO DE GPT-075 | Cotejo firmado app, tienda y privacidad.
```

## Respuesta inicial íntegra

```text
GPT-001 | A FAVOR | Aceptada con ZTE físico y versión; escritorio complementario; registrar pendiente si falta.
GPT-002 | A FAVOR | Sin objeción.
GPT-003 | A FAVOR | Sin objeción.
GPT-004 | A FAVOR | Sin objeción.
GPT-005 | A FAVOR | Sin objeción.
GPT-006 | A FAVOR | Sin objeción.
GPT-007 | A FAVOR | Sin objeción.
GPT-008 | A FAVOR | Sin objeción.
GPT-009 | A FAVOR | Sin objeción.
GPT-010 | A FAVOR | Sin objeción.
GPT-011 | A FAVOR | Sin objeción.
GPT-012 | A FAVOR | Sin objeción.
GPT-013 | A FAVOR | Sin objeción.
GPT-014 | A FAVOR | Sin objeción.
GPT-015 | A FAVOR | Sin objeción.
GPT-016 | A FAVOR | Sin objeción.
GPT-017 | A FAVOR | Sin objeción.
GPT-018 | A FAVOR | Sin objeción.
GPT-019 | A FAVOR | Sin objeción.
GPT-020 | A FAVOR | Sin objeción.
GPT-021 | A FAVOR | Sin objeción.
GPT-022 | A FAVOR | Sin objeción.
GPT-023 | A FAVOR | Sin objeción.
GPT-024 | A FAVOR | Sin objeción.
GPT-025 | A FAVOR | Sin objeción.
GPT-026 | A FAVOR | Sin objeción.
GPT-027 | A FAVOR | Sin objeción.
GPT-028 | A FAVOR | Sin objeción.
GPT-029 | A FAVOR | Sin objeción.
GPT-030 | A FAVOR | Sin objeción.
GPT-031 | A FAVOR | Sin objeción.
GPT-032 | A FAVOR | Sin objeción.
GPT-033 | A FAVOR | Sin objeción.
GPT-034 | A FAVOR | Sin objeción.
GPT-035 | A FAVOR | Sin objeción.
GPT-036 | A FAVOR | Sin objeción.
GPT-037 | A FAVOR | Sin objeción.
GPT-038 | A FAVOR | Sin objeción.
GPT-039 | A FAVOR | Sin objeción.
GPT-040 | A FAVOR | Sin objeción.
GPT-041 | A FAVOR | Sin objeción.
GPT-042 | A FAVOR | Sin objeción.
GPT-043 | A FAVOR | Sin objeción.
GPT-044 | A FAVOR | Sin objeción.
GPT-045 | A FAVOR | Sin objeción.
GPT-046 | A FAVOR | Sin objeción.
GPT-047 | A FAVOR | Sin objeción.
GPT-048 | A FAVOR | Sin objeción.
GPT-049 | A FAVOR | Sin objeción.
GPT-050 | A FAVOR | Sin objeción.
GPT-051 | A FAVOR | Sin objeción.
GPT-052 | A FAVOR | Sin objeción.
GPT-053 | A FAVOR | Sin objeción.
GPT-054 | A FAVOR | Sin objeción.
GPT-055 | A FAVOR | Sin objeción.
GPT-056 | A FAVOR | Sin objeción.
GPT-057 | A FAVOR | Aceptada idempotencia en servidor y confirmación tras reconectar; probar confirmación perdida.
GPT-058 | A FAVOR | Sin objeción.
GPT-059 | A FAVOR | Sin objeción.
GPT-060 | A FAVOR | Sin objeción.
GPT-061 | A FAVOR | Aceptada medición en Central real con zoom Windows y plantilla de 7 días.
GPT-062 | A FAVOR | Sin objeción.
GPT-063 | A FAVOR | Sin objeción.
GPT-064 | A FAVOR | Sin objeción.
GPT-065 | A FAVOR | Sin objeción.
GPT-066 | A FAVOR | Sin objeción.
GPT-067 | A FAVOR | Sin objeción.
GPT-068 | A FAVOR | Sin objeción.
GPT-069 | A FAVOR | Sin objeción.
GPT-070 | A FAVOR | Sin objeción.
GPT-071 | A FAVOR | Sin objeción.
GPT-072 | A FAVOR | Sin objeción.
GPT-073 | A FAVOR | Sin objeción.
GPT-074 | A FAVOR | Sin objeción.
GPT-075 | A FAVOR | Sin objeción.
GPT-076 | A FAVOR | Sin objeción.
GPT-077 | A FAVOR | Sin objeción.
GPT-078 | A FAVOR | Sin objeción.
GPT-079 | A FAVOR | Sin objeción.
GPT-080 | A FAVOR | Sin objeción.
GPT-081 | A FAVOR | Sin objeción.
GPT-082 | A FAVOR | Sin objeción.
GPT-083 | A FAVOR | Aceptada TalkBack manual en toda la app, no solo Macros/Suplementos.
GPT-084 | A FAVOR | Sin objeción.
GPT-085 | A FAVOR | Sin objeción.
GPT-086 | A FAVOR | Sin objeción.
GPT-087 | A FAVOR | Sin objeción.
GPT-088 | A FAVOR | Sin objeción.
GPT-089 | A FAVOR | Sin objeción.
GPT-090 | A FAVOR | Sin objeción.
GPT-091 | A FAVOR | Sin objeción.
GPT-092 | A FAVOR | Sin objeción.
GPT-093 | A FAVOR | Sin objeción.
GPT-094 | A FAVOR | Sin objeción.
GPT-095 | A FAVOR | Sin objeción.
GPT-096 | A FAVOR | Sin objeción.
GPT-097 | A FAVOR | Sin objeción.
GPT-098 | A FAVOR | Sin objeción.
GPT-099 | A FAVOR | Sin objeción.
GPT-100 | A FAVOR | Sin objeción.
GEM-001 | A FAVOR | Medir a 320/360 dp con letra grande sin fijar altura del diario.
GEM-002 | A FAVOR | Comparar Hoy actual vs reordenado con dos tareas cronometradas.
GEM-003 | A FAVOR | Sin objeción.
GEM-004 | A FAVOR | Distinguir desconocido, cero y día vacío sin alterar subtotales.
GEM-005 | A FAVOR | Campos desmarcados por defecto y confirmación explícita.
GEM-006 | A FAVOR | Banner opcional y descartable sin restar espacio a Registrar.
GEM-007 | A FAVOR | Verificar acceso actual al historial antes de añadir otro.
GEM-008 | DUPLICADO DE GPT-010 | Prioridad en búsqueda subsumida en la canónica.
GEM-009 | A FAVOR | Diferencias con precio de tienda y sin CTA inactivo.
GEM-010 | DUPLICADO DE GPT-008 | Contador subsumido en origen y estados de créditos.
GEM-011 | A FAVOR | Ofrecer 30 fotos (4,99) al agotar sin bloquear registro.
GEM-012 | A FAVOR | Explicar cálculo sobre masa magra con grasa opcional y tope.
GEM-013 | A FAVOR | Usar presets del onboarding sin alterar fórmula.
GEM-014 | A FAVOR | Sin objeción.
GEM-015 | A FAVOR | Verificar 88 ejercicios y videos en binario firmado.
GEM-016 | A FAVOR | Sin objeción.
GEM-017 | A FAVOR | Separar mapa/lista, series y récords con retorno al filtro.
GEM-018 | DUPLICADO DE GPT-072 | Exclusión de RepDB cubierta en binario firmado.
GEM-019 | A FAVOR | Comparar récords solo con misma variante, unidad y métrica.
GEM-020 | A FAVOR | Sin objeción.
GEM-021 | EN CONTRA | Reservar espacio vacío sin programas aprobados no procede.
GEM-022 | DUPLICADO DE GPT-026 | Control de etiquetas negativas preservando avisos.
GEM-023 | DUPLICADO DE GPT-023 | Bloqueo de «Lo tomo» y conservación de historial.
GEM-024 | A FAVOR | Bloques adaptables a letra grande con límites y avisos.
GEM-025 | A FAVOR | Literal «Coach de fitness y de transformación» preservando avisos.
GEM-026 | A FAVOR | Sin objeción.
GEM-027 | A FAVOR | Alinear campos y referencias ES/EN validando fuentes.
GEM-028 | A FAVOR | Sin objeción.
GEM-029 | A FAVOR | Tendencia solo con datos suficientes y privacidad cuidada.
GEM-030 | A FAVOR | Sin objeción.
GEM-031 | A FAVOR | Fotos opcionales por ángulo con borrador e idempotencia.
GEM-032 | DUPLICADO DE GPT-098 | Revisión de tarjetas contra promesas médicas.
GEM-033 | A FAVOR | Sin objeción.
GEM-034 | A FAVOR | Exportación voluntaria con vista previa y exclusión por defecto.
GEM-035 | A FAVOR | Tarjetas por duración; 30 USD referencia, no precio manual.
GEM-036 | A FAVOR | 10 productos con duración exacta sin añadir otras.
GEM-037 | CHOCA CON DECISIÓN | Glúteos tiene tarifas aprobadas 128/242/280 USD.
GEM-038 | A FAVOR | Corte 18:00 RD y 2 días laborables tras pago y formulario.
GEM-039 | A FAVOR | Sin objeción.
GEM-040 | A FAVOR | Ajuste 28 días sin equiparar mes a 28 ni confundir vencimiento.
GEM-041 | DUPLICADO DE GPT-034 | Distinción de alcance Solo rutina/Solo dieta.
GEM-042 | A FAVOR | Sin objeción.
GEM-043 | DUPLICADO DE GPT-046 | Horario RD y escritura fuera de horario.
GEM-044 | A FAVOR | Coach asignada y horario sin prometer hora exacta.
GEM-045 | A FAVOR | Adjuntos de chequeo y chat con vista previa y sin duplicados.
GEM-046 | A FAVOR | Consulta según retención respetando siempre el borrado.
GEM-047 | DUPLICADO DE GPT-098 | Control de plantillas sin promesas médicas.
GEM-048 | DUPLICADO DE GPT-052 | Cola de Central con urgencia y próxima acción.
GEM-049 | A FAVOR | Sin objeción.
GEM-050 | A FAVOR | Hitos de 28 días y vencimiento sin ajustes extra.
GEM-051 | DUPLICADO DE GPT-058 | Separación de datos de prueba.
GEM-052 | A FAVOR | Control de acceso por coach asignada en servidor y relevos.
GEM-053 | A FAVOR | Separar plan y compras propias; fotos fuera del plan.
GEM-054 | DUPLICADO DE GPT-054 | Validación de PDF, destinatario y versión.
GEM-055 | A FAVOR | Cálculo en servicio con feriados L–V y corte 18:00.
GEM-056 | A FAVOR | Idempotencia específica por compra, entrega y subida.
GEM-057 | DUPLICADO DE GPT-060 | Auditoría de cambios sin chat ni recibos.
GEM-058 | A FAVOR | Sin objeción.
GEM-059 | A FAVOR | Cuotas 10/30 por compra con atomicidad, sin caducidad inventada.
GEM-060 | A FAVOR | Auditar cobertura sintética con puertas separadas.
GEM-061 | DUPLICADO DE GPT-067 | Degradación por dependencia conservando lectura local.
GEM-062 | A FAVOR | Cobro solo en app con producción apagada.
GEM-063 | A FAVOR | Alinear SKU, duración, referencia y moneda de tienda.
GEM-064 | DUPLICADO DE GPT-070 | Restaurar compras y estados de resultado.
GEM-065 | DUPLICADO DE GPT-077 | Copia local vs restauración de compras.
GEM-066 | DUPLICADO DE GPT-068 | Contraste de textos y capturas con binario.
GEM-067 | A FAVOR | Sin objeción.
GEM-068 | DUPLICADO DE GPT-073 | Documentación reproducible de revisión por fase.
GEM-069 | DUPLICADO DE GPT-075 | Alineación de avisos y funciones activas.
GEM-070 | A FAVOR | Textos separados para copia del sistema y WhatsApp opcional.
GEM-071 | A FAVOR | Probar borrado en cuenta gratuita y de pago sin recibo.
GEM-072 | DUPLICADO DE GPT-050 | Notificaciones neutras sin datos clínicos.
GEM-073 | A FAVOR | Inventariar finalidad, destino y retención por tipo de foto.
GEM-074 | A FAVOR | Preservación transversal de datos y compras.
GEM-075 | A FAVOR | Separar permisos nativos y consentimientos por función.
GEM-076 | DUPLICADO DE GPT-083 | TalkBack manual en toda la app.
GEM-077 | A FAVOR | Gate de candidata-14 en prueba 46 con letra normal y grande.
GEM-078 | DUPLICADO DE GPT-085 | Letra grande, teclado, anchos e idiomas.
GEM-079 | A FAVOR | Coherencia ES/EN incluyendo errores y expansión.
GEM-080 | A FAVOR | Sin objeción.
GEM-081 | A FAVOR | Etiquetas accesibles en controles y fotos informativas.
GEM-082 | DUPLICADO DE GPT-088 | Medición de memoria en ZTE tras ciclos repetidos.
GEM-083 | A FAVOR | Separar listas de decodificación de medios.
GEM-084 | A FAVOR | Separar estado tras reinicio de sesión prolongada.
GEM-085 | A FAVOR | Sin objeción.
GEM-086 | A FAVOR | Sin objeción.
GEM-087 | A FAVOR | Presupuesto y dispersión en CI como humo; no sustituye ZTE.
GEM-088 | A FAVOR | Sin objeción.
GEM-089 | DUPLICADO DE GPT-098 | Revisión editorial ES/EN sin promesas médicas.
GEM-090 | A FAVOR | Sin objeción.
GEM-091 | A FAVOR | Aclarar 28 días y alcance frente a planes mensuales.
GEM-092 | A FAVOR | Validar borradores contra variante firmada.
GEM-093 | A FAVOR | Sin objeción.
GEM-094 | A FAVOR | Alinear precios, duraciones y plazos sin forzar mes a 28.
GEM-095 | DUPLICADO DE GPT-097 | Glosario bilingüe de nombres y acciones.
GEM-096 | A FAVOR | Confirmaciones claras con Deshacer de alcance exacto.
GEM-097 | DUPLICADO DE GPT-099 | Errores sin códigos internos preservando borradores.
GEM-098 | DUPLICADO DE GPT-098 | Detección de promesas médicas y atención 24/7.
GEM-099 | A FAVOR | Sin objeción.
GEM-100 | DUPLICADO DE GPT-075 | Cotejo firmado app, tienda y privacidad.
```

## Ampliación completa de los 116 motivos

```text
GPT-002 | A FAVOR | Evita inferir ayuno y sesgar promedios del historial.
GPT-003 | A FAVOR | Previene guardar en fecha equivocada por cambio de medianoche.
GPT-004 | A FAVOR | Evita duplicados al volver al catálogo a corregir.
GPT-005 | A FAVOR | Evita deshacer el registro equivocado tras dos guardados.
GPT-006 | A FAVOR | Acelera repetir comidas sin alterar el día original.
GPT-007 | A FAVOR | Evita sumar estimación IA no confirmada al diario.
GPT-008 | A FAVOR | Aclara saldo entre compras, paquete y plan sin mezclar.
GPT-009 | A FAVOR | Mejora búsqueda sin confundir yuca, yautía y ñame.
GPT-010 | A FAVOR | Evita inventar equivalencias cuando falta peso verificado.
GPT-011 | A FAVOR | El agua absorbida altera totales por 100 g.
GPT-012 | A FAVOR | Decimales y unidades importan más que el nombre.
GPT-013 | A FAVOR | Transparencia sobre grasa opcional y tope aprobado.
GPT-014 | A FAVOR | Cambios de meta no deben alterar histórico ya cerrado.
GPT-015 | A FAVOR | Mapa visual no es único selector accesible.
GPT-016 | A FAVOR | Evita confundir press plano con press cerrado.
GPT-017 | A FAVOR | Misma cifra puede significar cosas distintas.
GPT-018 | A FAVOR | Cerrar pantalla no debe reiniciar contadores.
GPT-019 | A FAVOR | Rutina de casa no siempre tiene equipo original.
GPT-020 | A FAVOR | Resolución no garantiza ejecución ni variante correcta.
GPT-021 | A FAVOR | Corregir digitación no debe obligar a cambiar modo.
GPT-022 | A FAVOR | Nivel general puede leerse como aprobación universal.
GPT-023 | A FAVOR | Ocultar botón no basta si hay ruta alterna.
GPT-024 | A FAVOR | Concentraciones distintas entre marcas no se extrapolan.
GPT-025 | A FAVOR | Enlace caído no invalida contenido automáticamente.
GPT-026 | A FAVOR | Linter debe distinguir evidencia de aviso de seguridad.
GPT-027 | A FAVOR | Sigla sola no explica origen de la ficha.
GPT-028 | A FAVOR | Útil para conversar con profesional sin regalar datos.
GPT-029 | A FAVOR | Una sola medición no sostiene una tendencia.
GPT-030 | A FAVOR | Comparar puede revelar más de lo esperado.
GPT-031 | A FAVOR | Viaje o equipo aclaran fluctuaciones sin diagnosticar.
GPT-032 | A FAVOR | Redondeos repetidos introducen deriva acumulada.
GPT-033 | A FAVOR | Un día ausente no invalida los demás.
GPT-034 | A FAVOR | Nombre correcto no garantiza entender alcance.
GPT-035 | A FAVOR | Pagar no implica formulario completo para arranque.
GPT-036 | A FAVOR | 18:00, fin de semana y feriado se interpretan mal.
GPT-037 | A FAVOR | Error de objetivo o disponibilidad genera idas y vueltas.
GPT-038 | A FAVOR | Cobrar sin capacidad compromete el plazo prometido.
GPT-039 | A FAVOR | Inicio puede desplazarse respecto a la compra.
GPT-040 | A FAVOR | 28 números no garantizan 28 días útiles.
GPT-041 | A FAVOR | Archivo viejo puede parecer pauta activa.
GPT-042 | A FAVOR | Coach necesita saber llegada, no ejecución.
GPT-043 | A FAVOR | Fin de beneficio no es borrado de historial.
GPT-044 | A FAVOR | Recapturar respuestas duplica trabajo y desalienta.
GPT-045 | A FAVOR | Plan que vence el día del ciclo no suma ajuste.
GPT-046 | A FAVOR | Puede enviar aunque no se conteste de inmediato.
GPT-047 | A FAVOR | Estados similares producen mensajes duplicados.
GPT-048 | A FAVOR | Selección errónea expone material personal.
GPT-049 | A FAVOR | Traspaso legítimo desconcierta sin aviso visible.
GPT-050 | A FAVOR | Pantalla bloqueada no debe revelar motivo del mensaje.
GPT-051 | A FAVOR | Ficha puede sugerir atención ya activa.
GPT-052 | A FAVOR | Color no explica qué debe hacer la coach.
GPT-053 | A FAVOR | Confundir Solo dieta con plan completo genera retrabajo.
GPT-054 | A FAVOR | PDF y ficha deben coincidir en destinatario y alcance.
GPT-055 | A FAVOR | Ausencia temporal no debe perder contexto operativo.
GPT-056 | A FAVOR | Equipo necesita actuar antes de llenar cupo.
GPT-058 | A FAVOR | Confundir sandbox con producción afecta trabajo de coaches.
GPT-059 | A FAVOR | Mejora capacidad sin leer fichas individuales.
GPT-060 | A FAVOR | Modificación tras entregar debe poder explicarse.
GPT-062 | A FAVOR | Vencer plan no debe revocar compra propia.
GPT-063 | A FAVOR | Dos compras simultáneas pueden superar límite.
GPT-064 | A FAVOR | Reintentos esperables no deben mover saldo dos veces.
GPT-065 | A FAVOR | Baja puede quedar a medias pese a confirmación visible.
GPT-066 | A FAVOR | Esquema nuevo no debe perder registros ni derechos.
GPT-067 | A FAVOR | Caída de fotos no debe tumbar Hoy.
GPT-068 | A FAVOR | Borrador de ficha puede enumerar capacidades de QA.
GPT-069 | A FAVOR | Precio manual puede no coincidir con moneda o impuestos.
GPT-070 | A FAVOR | Restaurar app o ZIP no es restaurar derechos.
GPT-071 | A FAVOR | Plan activo incluye Completa pero no fotos IA.
GPT-072 | A FAVOR | Datos ficticios pueden parecer producto disponible.
GPT-073 | A FAVOR | Revisor externo debe ubicar flujos sin instrucciones privadas.
GPT-074 | A FAVOR | Usuario puede conservar derechos independientes al vencer plan.
GPT-075 | A FAVOR | Integraciones apagadas no son flujos activos.
GPT-076 | A FAVOR | Nombre y métricas no deben salir sin intención.
GPT-077 | A FAVOR | Tres botones tienen efectos distintos y copias del sistema.
GPT-078 | A FAVOR | Compra no debe bloquear trámite de borrado.
GPT-079 | A FAVOR | Pedir cámara fuera de contexto genera incertidumbre.
GPT-080 | A FAVOR | Diagnosticar uso no requiere conservar material del usuario.
GPT-081 | A FAVOR | Persona debe saber qué contiene respaldo antes de moverlo.
GPT-082 | A FAVOR | «Todo se borra» es engañoso con distintos almacenamientos.
GPT-084 | A FAVOR | Rojo o verde no dice qué hacer a todos.
GPT-085 | A FAVOR | Teclado y letra compiten por espacio en equipos pequeños.
GPT-086 | A FAVOR | Video sin audio o vista limitada aún debe enseñar técnica.
GPT-087 | A FAVOR | Volver al inicio de lista obliga a repetir lectura.
GPT-088 | A FAVOR | Reinicio no cubre desgaste durante sesión real.
GPT-089 | A FAVOR | Galería no precisa decodificar todos los medios a la vez.
GPT-090 | A FAVOR | Diario debe abrir incluso con historial largo.
GPT-091 | A FAVOR | APK puede engordar sin nota por medios o dependencias.
GPT-092 | A FAVOR | Nombre regional no define porción ni calorías.
GPT-093 | A FAVOR | Nombre de archivo no prueba técnica ni derechos.
GPT-094 | A FAVOR | Usuario puede no tener ingrediente y sustituir mal.
GPT-095 | A FAVOR | Biblioteca de PDFs requiere trazabilidad y reglas visibles.
GPT-096 | A FAVOR | Plato reconocible a 1024 px se confunde a 64 px.
GPT-097 | A FAVOR | «Restaurar» puede nombrar acciones distintas según pantalla.
GPT-098 | A FAVOR | Término fuera de lugar cambia la promesa comercial.
GPT-099 | A FAVOR | Usuario necesita saber si esperar, reintentar o corregir.
GPT-100 | A FAVOR | Entrega a QA no equivale a salida en tienda.
GEM-003 | A FAVOR | Evita anotar alimento en comida equivocada por hora.
GEM-014 | A FAVOR | Reduce errores de registro antes de sumar al día.
GEM-016 | A FAVOR | Respeta decisión de mantener Rutina gratis antes.
GEM-020 | A FAVOR | Cambio de plan no debe borrar historial de entrenamiento.
GEM-026 | A FAVOR | Acelera encontrar opciones con respaldo fuerte o moderado.
GEM-028 | A FAVOR | Actualizaciones no deben perder referencias guardadas.
GEM-030 | A FAVOR | Terminar ciclo no debe sentirse como perder progreso.
GEM-033 | A FAVOR | Evita contaminar métricas personales o revisiones.
GEM-039 | A FAVOR | Aclara cómputo de entrega en festivos entre semana.
GEM-042 | A FAVOR | Mantiene seguimiento dentro del entorno sin canales paralelos.
GEM-049 | A FAVOR | Evita preparar plan o formato equivocado por cliente.
GEM-058 | A FAVOR | Evita cruces entre usuarios y planes distintos.
GEM-067 | A FAVOR | Evita cobros accidentales antes de tener cuentas listas.
GEM-080 | A FAVOR | Facilita tocar botones en movimiento o poca luz.
GEM-085 | A FAVOR | Reduce almacenamiento y memoria en dispositivos básicos.
GEM-086 | A FAVOR | Catálogos amplios provocan tirones al buscar o desplazar.
GEM-088 | A FAVOR | Tono natural mejora cercanía con público dominicano.
GEM-090 | A FAVOR | Ayuda a nuevos usuarios sin saturar la interfaz.
GEM-093 | A FAVOR | Muestra cómo aprovechar seguimiento dentro de ventana RD.
GEM-099 | A FAVOR | Mantiene coherencia redaccional en futuras entregas y revisiones.
```
