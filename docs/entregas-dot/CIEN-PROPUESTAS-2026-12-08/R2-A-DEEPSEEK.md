# Ronda 2-A · Respuestas de autor · DeepSeek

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
