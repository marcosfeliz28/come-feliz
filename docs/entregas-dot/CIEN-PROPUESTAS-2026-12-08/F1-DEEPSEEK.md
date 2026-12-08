| ID | Área | Tipo | Propuesta | Por qué | Cómo | Prioridad | Esfuerzo | Riesgo | ¿Choca con una decisión fija? |
|---|---|---|---|---|---|---|---|---|---|
| DS-001 | Servidor | cambio | Matriz única de derechos por área y producto. | Evita mezclar Macros, Rutina, planes y anuncios. | Documentar matriz; aceptación: cada compra mapea a derechos esperados. | alta | M | Derechos divergentes entre app y servidor. | No. |
| DS-002 | Servidor | nuevo | Estado de derecho por compra: pendiente, activo, reembolsado, expirado. | Permite acceso y cuota sin ambigüedad. | Aceptación: cada estado bloquea o concede según matriz. | alta | M | Estados incompletos. | No. |
| DS-003 | Servidor | cambio | Separar titularidad, acceso, cuota IA, historial y anuncios. | Evita que un permiso borre otro. | Aceptación: reembolso retira acceso y conserva historial. | alta | M | Mezcla de permisos. | No. |
| DS-004 | Tienda | nuevo | Catálogo canónico de SKU con duración y tipo. | Evita IDs y tipos irreversibles mal creados. | Aceptación: catálogo coincide con consolas y RevenueCat. Suposición: consolas vacías. | alta | S | SKU viejo creado. | No. |
| DS-005 | Tienda | cambio | No crear productos heredados basic/plus/coach. | Evita deuda irreversible. | Aceptación: no existen en tiendas ni en sandbox. | alta | S | Arrastrar escalera vieja. | No. |
| DS-006 | Tienda | nuevo | Fase de lanzamiento por familia de producto. | Reduce riesgo de QA incompleto. | Aceptación: cada fase tiene catálogo y rollback. | media | M | Abrir todo a la vez. | No. |
| DS-007 | Tienda | nuevo | Precios en USD y revisión de moneda RD. | Evita prometer pesos no verificados. | Aceptación: ficha y consola coinciden; no se promete DOP. | media | S | Expectativa de moneda. | No. |
| DS-008 | Tienda | nuevo | Texto de compra sin precio de ejemplo. | Evita vender con dato falso. | Aceptación: ninguna pantalla muestra precio inventado. | alta | S | Rechazo o queja. | No. |
| DS-009 | Tienda | nuevo | Declarar tipo de compra por producto antes de crear. | Apple y Google exigen coherencia. | Aceptación: matriz de tipos aprobada. Suposición: sin SKU creados. | alta | S | Tipo inmutable mal elegido. | No. |
| DS-010 | Tienda | cambio | Ocultar productos no comprables en versión de tienda. | Evita «próximamente» y rechazo. | Aceptación: no aparecen filas inactivas. | alta | S | Ficha anuncia futuro. | No. |
| DS-011 | Tienda | nuevo | Restauración de compras para herramientas. | Apple exige mecanismo de restauración. | Aceptación: restaurar dos veces no duplica derechos. | alta | M | Duplicación. | No. |
| DS-012 | Tienda | nuevo | Recuperación de planes por cuenta vinculada. | Planes no renovables no se restauran igual. | Aceptación: misma cuenta recupera; otra no ve. | alta | M | Pérdida tras reinstalar. | No. |
| DS-013 | Tienda | nuevo | Idempotencia de los 10 análisis IA incluidos. | Evita saldo duplicado al restaurar. | Aceptación: dos restauraciones dejan mismo saldo. | alta | M | Costo y confusión. | No. |
| DS-014 | Tienda | nuevo | Política de reembolso sobre cuota IA. | Evita créditos tras devolución. | Aceptación: reembolso no repone cuota. | alta | M | Abuso de créditos. | No. |
| DS-015 | Tienda | nuevo | Anuncios off con derecho vigente solapado. | Evita volver anuncios si otra compra los quita. | Aceptación: con dos compras, expirar una no activa anuncios. | alta | M | Regla absoluta falsa. | No. |
| DS-016 | Tienda | nuevo | Separar copia local de restauración de compras. | Son evidencias distintas. | Aceptación: prueba local no se reporta como compra. | alta | S | Confundir QA. | No. |
| DS-017 | Tienda | nuevo | Pruebas sintéticas de segunda cuenta. | Verifica que no se filtre compra ajena. | Aceptación: cuenta B no ve compra de A. | alta | S | Fuga de derechos. | No. |
| DS-018 | Tienda | nuevo | Prueba sintética de estado pendiente. | Evita acceso antes de confirmar pago. | Aceptación: pendiente no concede plan ni cuota. | alta | S | Acceso prematuro. | No. |
| DS-019 | Tienda | nuevo | Registro de estados de compra en Central. | Permite atender sin ver recibos. | Aceptación: Central muestra estado, no datos de pago. | media | M | Exposición de recibos. | No. |
| DS-020 | Tienda | cambio | No asumir renovación automática. | Ninguna decisión la aprueba. | Aceptación: textos y flujos no prometen renovación. | alta | S | Promesa falsa. | No. |
| DS-021 | Servidor | nuevo | Clave idempotente por evento de compra. | Evita servicios duplicados. | Aceptación: mismo evento dos veces crea un servicio. | alta | M | Duplicados. | No. |
| DS-022 | Servidor | nuevo | Fuente autoritativa para acceso y cuota. | El teléfono no debe conceder permisos. | Aceptación: cliente sin servidor no desbloquea. | alta | M | Manipulación local. | No. |
| DS-023 | Servidor | cambio | Distinguir compras de diario local. | Compras y datos no se resuelven igual. | Aceptación: conflicto de compra va a servidor; diario se conserva. | alta | M | Pérdida de ediciones. | No. |
| DS-024 | Servidor | nuevo | Resolución offline explícita y exportable. | No borrar ediciones sin aviso. | Aceptación: edición offline se conserva o se muestra conflicto. | alta | M | Sobrescritura silenciosa. | No. |
| DS-025 | Servidor | nuevo | Firma y caducidad de servicios offline. | Evita acceso eterno sin conexión. | Aceptación: servicio vencido no abre offline. | media | M | Acceso indefinido. | No. |
| DS-026 | Servidor | nuevo | Registro de acciones administrativas en Central. | Permite auditar cambios de estado. | Aceptación: cada cambio queda registrado. | media | M | Cambios sin rastro. | No. |
| DS-027 | Servidor | nuevo | Etiqueta de dato de prueba en Central. | Evita mezclar QA con reales. | Aceptación: datos sintéticos marcados y filtrables. | media | S | Mezcla de datos. | No. |
| DS-028 | Servidor | cambio | No borrar historial al expirar o reembolsar. | Preserva lo guardado. | Aceptación: historial visible y exportable tras expirar. | alta | S | Pérdida de datos. | No. |
| DS-029 | Servidor | nuevo | Calendario de feriados RD configurable. | El plazo debe contar feriados L–V. | Aceptación: feriado martes no extiende si arrancó lunes. | alta | S | Plazo mal calculado. | No. |
| DS-030 | Servidor | nuevo | Separar arranque, corte 18:00 y vencimiento. | Evita confundir soporte con plazo. | Aceptación: cada fecha se muestra por separado. | alta | S | Promesa confusa. | No. |
| DS-031 | Privacidad | cambio | Ficha solo anuncia funciones activas. | Evita rechazo y expectativa falsa. | Aceptación: ficha coincide con lo encendido. | alta | S | Anunciar futuro. | No. |
| DS-032 | Privacidad | nuevo | Distinguir copia del sistema y WhatsApp opcional. | Evita afirmar cifrado no validado. | Aceptación: textos separan cada canal. | alta | S | Afirmación falsa. | No. |
| DS-033 | Privacidad | nuevo | Borrado de cuenta gratuita sin recibo. | No debe exigirse compra para borrar. | Aceptación: cuenta sin compra puede borrar. | alta | M | Bloqueo de derechos. | No. |
| DS-034 | Privacidad | nuevo | No afirmar revocación Apple sin comprobar. | Es un estado no verificado. | Aceptación: textos usan lenguaje condicional. | alta | S | Promesa legal falsa. | No. |
| DS-035 | Privacidad | nuevo | Notificaciones sin datos de salud. | Reduce exposición. | Aceptación: notificación no contiene diagnóstico ni plan. | alta | S | Fuga en pantalla bloqueada. | No. |
| DS-036 | Privacidad | nuevo | Clasificar foto IA como dato de salud cuando corresponda. | Coherencia con declaración. | Aceptación: declaración y flujo coinciden. | media | M | Declaración incompleta. | No. |
| DS-037 | Privacidad | nuevo | Revisar ATT y ads antes de publicar. | Evita rechazo. | Aceptación: declaración cubre rastreo si existe. | media | M | Declaración ausente. | No. |
| DS-038 | Privacidad | nuevo | Retención diferenciada de fotos, PDF y formulario. | Evita conservar más de lo necesario. | Aceptación: cada tipo tiene plazo documentado. | media | M | Retención indefinida. | No. |
| DS-039 | Privacidad | nuevo | Acceso mínimo de coaches a conversaciones y PDF. | Protege datos de salud. | Aceptación: coach solo ve servicios asignados. | alta | M | Acceso amplio. | No. |
| DS-040 | Privacidad | nuevo | Borrado distinguido de revocación de tienda. | Son eventos distintos. | Aceptación: reembolso no equivale a borrado. | media | S | Confusión de estados. | No. |
| DS-041 | Planes y retos | cambio | Plazo inicia con pago y formulario completo. | Evita discutir arranque. | Aceptación: formulario incompleto no avanza. | alta | S | Plazo mal contado. | No. |
| DS-042 | Planes y retos | nuevo | Corte de formulario a las 18:00 RD. | Fija límite operativo. | Aceptación: envío después de corte arranca siguiente día laborable. | alta | S | Ambigüedad de hora. | No. |
| DS-043 | Planes y retos | nuevo | Mostrar fecha de vencimiento calculada. | Transparencia para el cliente. | Aceptación: cliente ve fecha antes de pagar. | media | S | Promesa confusa. | No. |
| DS-044 | Planes y retos | nuevo | Ajuste cada 28 días con hitos visibles. | Coherencia con decisión fija. | Aceptación: plan 1/2/3 meses muestra hitos 28/56/84. | alta | S | Ajuste faltante. | No. |
| DS-045 | Planes y retos | nuevo | Marcar decisión pendiente de 1 mes vs 28 días. | No inventar equivalencia. | Aceptación: documento y UI no equiparan. | alta | S | Promesa falsa. | No. |
| DS-046 | Planes y retos | nuevo | Estado recuperable de plan incompleto. | Evita perder formulario. | Aceptación: se retoma sin rehacer. | media | M | Pérdida de avance. | No. |
| DS-047 | Planes y retos | nuevo | PDF recuperable desde el servicio. | Evita reembolso por archivo perdido. | Aceptación: PDF se descarga tras reinstalar. | media | M | Archivo perdido. | No. |
| DS-048 | Planes y retos | nuevo | Pausa solo si está decidida. | No prometer función no aprobada. | Aceptación: no aparece si no está habilitada. | media | S | Función fantasma. | No. |
| DS-049 | Planes y retos | cambio | Retos 28 días con contenido validado. | Evita contenido de 21 días. | Aceptación: contenido y ficha dicen 28. | alta | M | Desalineación. | No. |
| DS-050 | Planes y retos | nuevo | Glúteos con precio calculado en tienda. | No publicar cifra 15 % en texto. | Aceptación: UI no muestra «15 %». | media | S | Filtración de precio. | No. |
| DS-051 | Chat | cambio | Elegibilidad por servicio con scope. | Solo dieta/rutina deben abrir chat. | Aceptación: compra de scope abre chat; reembolso lo cierra. | alta | M | Chat inaccesible. | No. |
| DS-052 | Chat | nuevo | Retención y borrado del chat definidos. | Protege datos de salud. | Aceptación: política visible y aplicada. | alta | M | Conservación indefinida. | No. |
| DS-053 | Chat | nuevo | Chat apagado hasta QA de privacidad. | Evita exponer datos. | Aceptación: no hay acceso en versión de tienda. | alta | S | Activación prematura. | No. |
| DS-054 | Chat | nuevo | Mensajes de sistema sin datos clínicos. | Reduce exposición. | Aceptación: texto genérico. | media | S | Fuga contextual. | No. |
| DS-055 | Central | cambio | Ver permisos, retos y planes sin recibos. | Coaches necesitan contexto. | Aceptación: Central muestra estado, no pago. | alta | M | Exposición de recibos. | No. |
| DS-056 | Central | nuevo | Cola de «planes por hacer» por vencimiento. | Prioriza entrega. | Aceptación: orden por fecha límite. | media | M | Cola desordenada. | No. |
| DS-057 | Central | nuevo | Etiqueta de alcance en planes. | Distingue dieta, rutina, glúteos. | Aceptación: cada plan muestra scope. | media | S | Confusión operativa. | No. |
| DS-058 | Central | nuevo | Alerta de reembolso en el servicio. | Coaches deben saber. | Aceptación: reembolso visible al instante. | media | S | Atención a reembolsado. | No. |
| DS-059 | Central | nuevo | Auditoría de cambios de estado. | Permite rastrear errores. | Aceptación: cada cambio tiene registro. | media | M | Cambios sin rastro. | No. |
| DS-060 | Central | nuevo | No mostrar datos de prueba como reales. | Evita confundir QA. | Aceptación: etiqueta y filtro. | media | S | Mezcla de datos. | No. |
| DS-061 | Macros | cambio | Tras agregar, quedarse en búsqueda con deshacer. | Registrar hoy obliga a saltar a Hoy. | Aceptación: desayuno de 3 alimentos ≤8 toques. Suposición: fallo vigente. | alta | M | Flujo lento. | No. |
| DS-062 | Macros | nuevo | Selector de comida en Registrar y plato. | La hora no siempre coincide. | Aceptación: se cambia comida y se recuerda 2 h. | alta | S | Datos mal ubicados. | No. |
| DS-063 | Macros | cambio | Combos dominicanos visibles y editables. | Ya existen, pero quedan fuera. | Aceptación: combos alcanzables a 360 px. | alta | M | Acceso roto. | No. |
| DS-064 | Macros | nuevo | Multiselección «Agregar 3 a Desayuno». | Reduce toques. | Aceptación: 3 alimentos en una acción. | media | M | Flujo largo. | No. |
| DS-065 | Macros | cambio | Porciones USDA domésticas por defecto. | Evita «1 oz líq» y «pulgada lineal». | Aceptación: cerveza en botella/vaso; guineo en unidad. | alta | M | Registro erróneo. | No. |
| DS-066 | Macros | cambio | Orden de resultados por frecuencia RD. | «Habichuela» prioriza postre. | Aceptación: guisadas antes que dulce. | media | S | Búsqueda confusa. | No. |
| DS-067 | Macros | cambio | «¿Qué como ahora?» filtrado por momento. | Desayuno no debe sugerir ceviche. | Aceptación: desayuno solo propone desayunos. | alta | S | Sugerencia no creíble. | No. |
| DS-068 | Macros | cambio | Redondear pulgadas y libras al mostrar. | Evita decimales de máquina. | Aceptación: «4 in» y «165 lb». | alta | S | Desconfianza. | No. |
| DS-069 | Macros | nuevo | «Usar como mi meta diaria» con deshacer. | El cálculo no sirve si no se aplica. | Aceptación: meta cambia y se deshace. | media | S | Cálculo sin uso. | No. |
| DS-070 | Macros | nuevo | Mini barra de total del día en Registrar. | Falta contexto de cuánto queda. | Aceptación: muestra consumido/meta. | media | S | Registro a ciegas. | No. |
| DS-071 | Macros | nuevo | Ocultar Avanzado si no se puede comprar. | Evita callejón sin salida. | Aceptación: no hay pantalla bloqueada sin acción. | media | S | Frustración. | No. |
| DS-072 | Macros | nuevo | Presets de actividad y ritmo del onboarding. | Dos vocabularios confunden. | Aceptación: mismos textos en ambos. | media | S | Elección ambigua. | No. |
| DS-073 | Macros | cambio | Semáforo sin tarjeta vacía. | «Sin color» es ruido. | Aceptación: no se muestra tarjeta sin datos. | media | S | Ruido visual. | No. |
| DS-074 | Macros | nuevo | Formateador único de porcentajes. | «50%» y «3 %» conviven. | Aceptación: un solo formato. | baja | S | Incoherencia. | No. |
| DS-075 | Rutina | cambio | Tope de 3 rutinas solo para crear. | No borrar existentes. | Aceptación: 5 rutinas previas se usan. | alta | S | Pérdida de datos. | No. |
| DS-076 | Rutina | nuevo | Rutinas de plan no cuentan al tope. | Son parte de compra. | Aceptación: rutina de plan no consume cupo. | alta | S | Bloqueo indebido. | No. |
| DS-077 | Rutina | nuevo | Aviso previo al cambio de tope. | Transparencia. | Aceptación: aviso antes de aplicar. | media | S | Sorpresa. | No. |
| DS-078 | Suplementos | cambio | Quitar «Lo tomo» en sustancias peligrosas. | Decisión fija de solo información. | Aceptación: no existe acción de consumo. | alta | S | Riesgo de seguridad. | No. |
| DS-079 | Suplementos | nuevo | Etiqueta visible de riesgo y aviso médico. | Seguridad y tienda. | Aceptación: aviso se ve sin scroll. | alta | S | Aviso escondido. | No. |
| DS-080 | Suplementos | cambio | Enlaces editoriales separados de compra. | Evita aparentar venta. | Aceptación: enlace no lleva a carrito. | media | S | Confusión comercial. | No. |
| DS-081 | Suplementos | nuevo | Fuentes con fecha de consulta. | Credibilidad. | Aceptación: cada fuente muestra fecha. | media | S | Fuente viva sin control. | No. |
| DS-082 | Suplementos | nuevo | Buscador con sinónimos locales. | «Ácido ascórbico» debe encontrar vitamina C. | Aceptación: sinónimos devuelven misma ficha. | media | S | Búsqueda fallida. | No. |
| DS-083 | Suplementos | nuevo | Solo evidencia fuerte/moderada visible. | Decisión fija. | Aceptación: no hay etiquetas negativas. | alta | S | Incoherencia. | No. |
| DS-084 | Progreso | cambio | Candado por área, no por escalón. | Gráficas son de Macros. | Aceptación: candado depende de macros avanzada. | media | S | Permiso mezclado. | No. |
| DS-085 | Progreso | nuevo | Exportar medidas y fotos. | Preserva datos. | Aceptación: exportación funciona sin compra. | media | M | Cautiverio de datos. | No. |
| DS-086 | Progreso | nuevo | Distinguir foto de progreso y foto IA. | Son datos distintos. | Aceptación: retención y permiso separados. | media | S | Mezcla de datos. | No. |
| DS-087 | Hoy | cambio | Mostrar total del día sin duplicar listas. | «Comida», «Nutrición» y «Tus comidas» repiten. | Aceptación: una sola lista clara. | media | M | Pantalla larga. | No. |
| DS-088 | Hoy | nuevo | Acceso directo a Registrar desde Hoy. | Reduce pasos. | Aceptación: un toque a Registrar. | media | S | Navegación profunda. | No. |
| DS-089 | Hoy | nuevo | No perder borrador al cambiar de pantalla. | Evita rehacer. | Aceptación: borrador se conserva. | media | M | Pérdida de avance. | No. |
| DS-090 | Accesibilidad | cambio | Corregir zona desplazable de Registrar a letra grande. | Fallo reproducido en ZTE. | Aceptación: combos, Recientes y Crear receta visibles. | alta | M | Acceso roto. | No. |
| DS-091 | Accesibilidad | nuevo | TalkBack con etiquetas correctas fuera de Macros/Suplementos. | Solo se probó parte. | Aceptación: controles anunciados correctamente. | alta | M | Exclusión. | No. |
| DS-092 | Accesibilidad | nuevo | Prueba manual de letra muy grande en toda la app. | ZTE no cubre todo. | Aceptación: sin zonas de 0 px. | alta | M | Texto inaccesible. | No. |
| DS-093 | Rendimiento | nuevo | Medir arranque y memoria en ZTE por flujo. | 8 PASA no es pase global. | Aceptación: métricas por flujo documentadas. | alta | M | Cierres en gama baja. | No. |
| DS-094 | Rendimiento | nuevo | Carga diferida de fotos de Suplementos. | 81 fotos empaquetadas pesan. | Aceptación: no carga todas al inicio. | media | S | Arranque lento. | No. |
| DS-095 | Rendimiento | nuevo | Límite de imágenes simultáneas en listas. | Memoria en ZTE. | Aceptación: listas largas sin cierre. | media | M | Consumo alto. | No. |
| DS-096 | Contenido y Textos | cambio | Unificar horario L–V 9–18, sábado 9–12, domingo libre. | Evita «24 horas» y WhatsApp diario. | Aceptación: todas las pantallas iguales. | alta | S | Promesa inconsistente. | No. |
| DS-097 | Contenido y Textos | cambio | Quitar «garantizado» y promesas médicas. | Decisión fija. | Aceptación: revisión de textos sin esas frases. | alta | S | Riesgo de tienda. | No. |
| DS-098 | Contenido y Textos | nuevo | Borradores bilingües no publicados hasta QA. | Evita anunciar lo no probado. | Aceptación: solo textos aprobados visibles. | media | S | Publicación prematura. | No. |
| DS-099 | Contenido y Textos | nuevo | Fotos candidatas integradas solo tras revisión. | Hay reemplazos no probados. | Aceptación: cada foto nueva revisada en app. | media | M | Imagen incorrecta. | No. |
| DS-100 | Contenido y Textos | nuevo | Matriz de QA sintética por área y estado. | Faltan pruebas de compra, reembolso y expiración. | Aceptación: cada caso registrado y aprobado. | alta | M | Cobertura incompleta. | No. |
