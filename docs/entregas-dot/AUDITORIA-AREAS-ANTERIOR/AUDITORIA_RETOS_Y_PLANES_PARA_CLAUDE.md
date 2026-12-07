# Come Feliz — Auditoría de «Retos y planes» para Claude

Fecha de revisión: 3 de octubre de 2026.
Fuente auditada: adjunto `1621530e-2174-408c-9f74-7c215c7939f9.tmp`, 288 líneas. Las referencias Lxx corresponden a este archivo. No son líneas de implementación.

## Dictamen y alcance

La propuesta es viable como ampliación, pero no está preparada para cobrar y recibir formularios de salud y fotos reales. Se puede avanzar con pantallas y contenido ficticio mientras se resuelven los bloqueos. El cifrado, los cobros y la sincronización necesitan diseños verificables antes de implementarse.

Esta es una auditoría de especificación, no una auditoría de código. No se aportaron el repositorio actualizado, docs/API.md, docs/PUBLICAR.md, configuración de RevenueCat ni contratos. No puedo confirmar que el login, panel, compras, respaldo o revocación descritos como existentes funcionen realmente. No se ejecutaron tests ni builds de Come Feliz. Se leyeron el adjunto y fuentes oficiales/documentación primaria enlazadas al final.

«Error real» significa contradicción, afirmación incorrecta u omisión observable en el documento; no significa vulnerabilidad explotada. «A VERIFICAR» significa riesgo cuya existencia o aplicabilidad requiere código, configuración, contrato o revisión profesional. «Bloqueo» impide habilitar esa parte comercial/sensible, no todo el contador local.

## 1. Errores reales y huecos comprobables de la especificación

| ID | Área / gravedad | Ubicación | Hallazgo | Por qué importa / evidencia | Corrección para Claude |
| --- | --- | --- | --- | --- | --- |
| E01 | Producto / Alta | L101–109 | Se compra antes de hacer el filtro de seguridad y conocer si se puede prestar el servicio. | El propio filtro L69 puede impedir comenzar después de pagar. Inferencia directa del flujo; no una prohibición universal de tienda. | Elegibilidad mínima, consentimiento y disponibilidad antes del cobro. Para personalizados, revisión previa cuando corresponda. Después de pagar, el formulario detallado. Definir qué ocurre si cambian las condiciones. |
| E02 | Datos / Alta | L135, L150 | Se afirma que la copia del teléfono ya recupera el diario sin evidencia. | Android Auto Backup depende de configuración, condiciones y cuota de 25 MB; puede no ejecutarse [S06]. No equivale a sincronización iOS↔Android. | Retirar la garantía. Comprobar inclusión de SQLite, archivos y claves, restauración real y compatibilidad. Mantener exportación/importación validada disponible. |
| E03 | Producto / Alta | L20, L57, L108, L131, L146 | «Todo funciona sin internet» incluye operaciones que necesitan servidor/tienda. | Compra inicial, login inicial, descarga de contenido nuevo, WhatsApp y revisión humana requieren conexión. La ejecución automática al regresar internet no está garantizada si el proceso permanece cerrado. Razonamiento técnico. | Prometer uso offline de contenido ya descargado y captura local. Sincronizar al abrir/activar la app y al detectar conexión; tareas de fondo según capacidades comprobadas del SO. Mostrar pendiente/error/última sincronización. |
| E04 | Datos / Alta | L147 | «El avance se suma» no define desmarcar, corregir ni eliminar. | Una unión de casillas vuelve a marcar una serie desmarcada; sumar reenvíos duplica datos. Razonamiento técnico. | Eventos con UUID, operación explícita, versiones y deduplicación; tombstones de borrado; revisión de conflictos según entidad. Ni pesos ni comidas se suman ciegamente. |
| E05 | Cobros / Bloqueo | L203–207, L214 | No están definidos activación, fecha de fin, repeticiones, restauración ni asignación de transacciones a rondas. | RevenueCat soporta estos productos; un consumible añadido a un entitlement puede abrirlo indefinidamente [S02]. | Registro servidor por transacción, producto, dueño, entorno, duración y estado. Una compra = un derecho; un evento repetido no crea otro. El servidor calcula inicio/fin, independiente del entitlement genérico. |
| E06 | Tiendas / Media | L207, L272 | Se usa 3.1.2 como referencia de suscripciones no renovables. | El texto actual de 3.1.2 trata las auto-renovables [S01]. Apple sí define no renovables en otra documentación [S03]. | Corregir la referencia. No rechazar el modelo por esta cita errónea; probar su implementación y recuperación con SDK/tiendas actuales. |
| E07 | Negocio / Media | L23, L209 | Presenta el 15 % como una regla uniforme bajo un millón y ligada a cuenta estadounidense. | Apple usa proceeds y cuentas asociadas; Google tiene condiciones y tablas según mercados/programas [S04, S05]. | Inscripción y términos aplicables, mercado del comprador, impuestos, comisiones de plataforma/proveedor y devoluciones. No presupuestar la aprobación. |
| E08 | Datos / Alta | L115–119 | Un PDF externo se promete también como plan estructurado día por día. | No se describe cómo obtener comidas, porciones, ejercicios y días desde ese PDF. Razonamiento técnico. | Dos entregas explícitas: plan estructurado con PDF generado, o PDF adjunto sin prometer registro automático. No añadir extracción IA como supuesto. |
| E09 | Privacidad / Alta | L138–141, L154, L170 | Los datos cifrados y las fotos locales no están delimitados con precisión. | El avance y peso también son sensibles; fotos solicitadas para el plan suben y «fotos de progreso personales» no. Puede confundirse una foto entre flujos. | Inventario campo por campo: propósito, dueño, almacenamiento, cifrado, destinatarios y borrado. Separar galería local y entrega al coach con acción explícita. No afirmar que un ID o una foto sin cara sea anónimo. |
| E10 | Privacidad / Alta | L169, L177, L179 | «Solo Marcos», «el servidor no puede leer» y «borrarlo todo» son promesas más amplias que el diseño. | WhatsApp, metadatos y recibos tienen otros participantes; PDFs descargados no pueden revocarse. Puede haber retención legítima [S07]. | Describir exactamente quién ve el contenido y quién procesa metadatos; distinguir borrado activo, réplicas, respaldos, registros mínimos y copias exportadas. Nunca prometer eliminación universal instantánea. |
| E11 | Tiendas / Alta | L173–177 | Falta el canal web de solicitud de borrado de cuenta. | Google pide ruta dentro de la app y recurso web cuando hay creación de cuentas [S07]; Apple pide iniciar el borrado en la app [S08]. | Implementar ambos canales, verificar identidad y procesar solicitudes sin exigir reinstalar. Distinguir borrar datos del plan y borrar cuenta. |
| E12 | Implementación / Alta | L103, L105, L218–224 | Los diagramas exportados son marcadores de contenido incrustado; las cuatro fases no aparecen desarrolladas. | No se puede comprobar la entrega de A/B/C/D ni sus condiciones. Evidencia del adjunto. | Reponer fases, dependencias, pruebas y entregables en texto. No comenzar pagos/fotos reales solo por haber terminado pantallas. |

## 2. Riesgos y obligaciones A VERIFICAR

| ID | Área / gravedad | Ubicación | Hallazgo | Por qué / fuente | Resolución requerida |
| --- | --- | --- | --- | --- | --- |
| V01 | Seguridad / Bloqueo | L154–161 | El E2EE no incluye autenticación de la clave pública, cifrado autenticado, rotación ni revocación por miembro. | Un servidor comprometido podría entregar otra clave; cifrar no autentica al destinatario. OWASP recomienda cifrado autenticado y gestión de claves [S09]. | Diseño criptográfico revisado: biblioteca mantenida, cifrado híbrido autenticado, nonces correctos, key IDs y confianza verificable. No cifrar fotos enteras directamente con RSA ni inventar criptografía. Probar manipulación y cambio de clave. |
| V02 | Seguridad / Bloqueo | L158–164 | Una clave privada en el panel web puede quedar expuesta por XSS o código servido alterado. | El servidor puede distribuir JavaScript que capture texto/clave cuando se descifra. Inferencia sobre la arquitectura web, no explotación observada. | Definir amenaza y límite real del E2EE; despliegue protegido, dependencias controladas, CSP, render seguro, sin scripts de anuncios/analítica en el panel. Proteger también laptop y recuperación. |
| V03 | Seguridad / Bloqueo | L113, L164, L171 | MFA y enlaces cortos no especifican autorización por objeto ni límites de subida. | Cambiar un ID no debe permitir acceder a otro cliente; una URL filtrada puede reutilizarse mientras siga válida. Riesgo de diseño. | Sesión de usuario validada; cuenta/rol/propiedad comprobados en cada endpoint; archivos privados; cuotas y validación de tipo/tamaño; CSRF cuando aplique, rate limits, sesiones revocables y logs sin contenido sensible. Probar acceso cruzado. |
| V04 | Seguridad / Alta | L108–112, L131, L160 | No se describe la protección de borradores, temporales, miniaturas, caché y descifrados. | E2EE de subida no protege automáticamente los datos del teléfono ni la laptop. Riesgo de diseño. | Guardar originales privados, limpiar temporales/EXIF y ubicación probados, cifrar el almacenamiento sensible con claves protegidas. Verificar API/SDK antes de elegir tecnología. No guardar secretos en AsyncStorage ni keys/PHI en logs. |
| V05 | Datos / Bloqueo | L175–177, L145–147 | El borrado puede ser deshecho por una cola offline o restauración de respaldo. | Un dispositivo antiguo puede reenviar datos borrados. Razonamiento técnico. | Marcar eliminación en servidor, revocar sesiones, invalidar colas por cuenta/época y evitar resurrección tras restaurar. TTL y política de respaldos; registrar y probar la eliminación completa de objetos y derivados. |
| V06 | Cobros / Bloqueo | L199–214 | Faltan validación de compras, entorno y procesamiento idempotente de notificaciones. | RevenueCat documenta autenticación, reintentos y posibles duplicados [S10]. | No confiar en `isPremium` ni productId del cliente. Webhook autenticado según capacidades actuales; UNIQUE de transacción/evento, reconciliación, tratamiento de pendiente/reembolso/transferencia y separación sandbox/producción. |
| V07 | Cobros / Alta | L123, L147, L214 | Revocación inmediata y offline ilimitado no se pueden garantizar a la vez. | Un equipo sin red no recibe un reembolso. El reloj local tampoco es autoridad fiable. Razonamiento técnico. | Definir vigencia offline y margen de gracia explícitos, estado firmado del servidor y renovación al conectar. Aceptar/documentar la exposición residual. No borrar el diario del usuario por un reembolso. |
| V08 | Salud / Bloqueo | L40, L48–69 | Objetivo y tramo calórico no bastan para validar una plantilla para una persona. | No se detallan alergias, unidades, actividad, cálculo ni validación nutricional. No se ha aportado contenido de dietas. Opinión técnica y límite clínico. | Nutricionista responsable aprueba criterios, porciones, alimentos crudos/cocidos, macros y contraindicaciones. Inputs con unidades/rangos; mínimo individual validado, no simple piso universal. No imponer porcentajes por marca personal sin revisión. |
| V09 | Salud / Alta | L69, L101–109 | Un filtro de salud se podría convertir en una derivación automática hacia otro producto que tampoco es apto. | «Escribir a Marcos» no acredita evaluación sanitaria ni autorización clínica. Opinión sobre el flujo. | Ningún override del coach sin protocolo competente; definir qué se excluye, qué admite revisión y qué se deriva. Preguntar por medicación relevante, no bloquear sin distinción a todo usuario que tome cualquiera. |
| V10 | Salud / Alta | L73–97 | La animación correcta y «si duele, para» no validan toda la rutina. | Faltan nivel, material, limitaciones, progresión, instrucciones y adaptación. Opinión de diseño. | Revisión técnica humana de movimiento y prescripción; texto y modo sin movimiento; descargar recursos verificados. No asegurar que todo Lottie pesa menos o consume menos: medir tamaño/CPU/render. |
| V11 | Privacidad / Bloqueo | L135, L150 | La propuesta se apoya en iCloud para datos que podrían ser información personal de salud. | Apple 5.1.3(ii) restringe almacenar esa información en iCloud [S01]. No se ha demostrado qué archivos/configuración quedan en respaldo del SO ni si es almacenamiento explícito. | Distinguir CloudKit/iCloud propio, respaldo automático del dispositivo y exportación del usuario. Revisar clasificación, exclusiones y recuperación con las APIs/configuraciones reales. No afirmar que todo backup del SO viola la regla ni prometer respaldo seguro sin verificar. |
| V12 | Tiendas / Alta | L18, L109, L164, L179 | No se acredita la entidad titular que publicará una app con información sensible. | Apple 5.1.1(ix) contempla presentación por entidad legal en servicios regulados o con información sensible [S01]. La clasificación concreta de esta app debe revisarse. | Verificar cuenta de organización/titular y correspondencia con responsable del tratamiento y política. Una cuenta bancaria en EE. UU. no lo resuelve. |
| V13 | Privacidad / Alta | L183–193 | Faltan implementación y mapa real de SDK/destinatarios para las fichas. | Consentimiento del SO, salud y publicidad no son el mismo permiso. Google requiere declaraciones y tratamiento seguro [S11, S12]. | Salud/fotos/identificadores vinculados según flujo; no mandar respuestas, fotos, medidas ni objetivos a anuncios o analítica. Revisar también eventos/URLs/crash reports. Cámara puntual y selector de fotos mínimo [S13]. |
| V14 | Legal / Bloqueo | L188–194 | Nombrar leyes no determina base legal, alcance ni responsable. | RD contempla consentimiento escrito para salud y reglas de transferencias; Washington incluye excepciones de necesidad del servicio; RGPD tiene alcance territorial; HIPAA depende de entidades/relaciones [S14–S17]. | Asesoría jurídica por mercados antes de datos reales. Consentimiento/versionado y prueba electrónica, encargados, transferencias, acceso/rectificación/exportación y derechos. No declarar aplicabilidad universal ni cumplimiento automático. |
| V15 | Legal / Alta | L193–195 | Falta evaluar incidentes bajo FTC si hay usuarios de EE. UU. | No estar sujeto a HIPAA no elimina otras obligaciones. La FTC explica aplicaciones dietéticas con datos de varias fuentes [S18]. | Determinar si HBNR aplica y establecer respuesta, responsables, notificación y evidencias. No asegurar que la mera presencia de fotos activa automáticamente la regla. |
| V16 | Negocio / Alta | L101, L121, L123, L251 | No están definidos entrega, activación y carga real de seguimiento. | Vender semanas sin indicar cuándo empiezan y cuánto soporte incluyen causa reclamos y sobrecarga. Opinión operativa. | Cupo, plazo visible y recordatorios; semanas desde activación posterior a entrega según términos; frecuencia de revisiones, canal/horario y límites claros. No prometer WhatsApp ilimitado. |
| V17 | Cobros / Alta | L67, L207, L216 | Identidad, vinculación y migración del Coach actual no están resueltas. | RevenueCat documenta restauración con App User IDs y transferencias; sin diseño se pierde compra o se asigna a otra cuenta [S19]. | Cuenta interna estable, verificar login servidor, enlazar proveedores mediante reautenticación; no unir por nombre/email sin prueba. Mantener contador sin cuenta. Conservar derechos vendidos y decidir créditos/códigos antes de cambiar catálogo. |

## 3. Mejoras opcionales y correcciones menores

| ID | Gravedad | Ubicación | Mejora | Motivo |
| --- | --- | --- | --- | --- |
| M01 | Baja | L33–35 | Elegir «Quiero un plan con Marcos» / «Quiero contar mis calorías», explicando definición o ganancia muscular en el subtítulo. | Opinión UX: es más claro y no promete un resultado físico garantizado. «Secado» puede explicarse; no es una prohibición automática. |
| M02 | Media | L54–65 | Variantes revisadas y versionadas por ronda; mostrar historial y reprogramación voluntaria. | No prometer diversidad ilimitada si solo hay unas pocas plantillas. Fechas deben ser coherentes con inicio y pausas. |
| M03 | Baja | L62, L235 | Mostrar macros por defecto con opción de ocultar la presentación. | Transparencia; ocultar no elimina el cálculo necesario para validar la dieta. Mantener coherencia con contador y registros. |
| M04 | Media | L109, L238 | Fotos opcionales cuando no sean indispensables; prendas deportivas elegidas por la persona, sin exigir dos piezas. | Minimización y comodidad. La foto no prueba composición corporal ni autoriza un diagnóstico. |
| M05 | Media | L63 | Registro «Lo comí» con deshacer y porción editable. | La acción debe copiar una instantánea nutricional y evitar duplicación accidental, sin impedir que el usuario registre de nuevo una segunda porción de forma explícita. |
| M06 | Baja | L93 | Comenzar con biblioteca pequeña validada y un único formato con pruebas. | «50» no es un requisito de calidad. Contrato del animador debe transferir/licenciar los derechos; contratar no garantiza propiedad. |

## 4. Las trece decisiones de Marcos

Estas recomendaciones son decisiones de producto/arquitectura, no mandatos generales de las tiendas.

| Decisión de sección 9 | Recomendación | Por qué |
| --- | --- | --- |
| 1. Nombres A/B/C | C con subtítulos descriptivos. | Claridad de elección, sin promesa de transformación garantizada. |
| 2. Asignación | Automática solo para guías ya validadas y personas elegibles; personalizados con revisión humana. | Rapidez sin convertir plantilla por calorías en evaluación clínica. |
| 3. Tramos y rondas | Definir con nutricionista y validar antes de vender. | No inventar límites ni prometer una ronda distinta indefinidamente. |
| 4. Macros | Visibles por defecto; ocultar solo presentación. | Facilita entender y verificar la dieta. |
| 5. Animaciones | Paquete comercial con licencia de distribución móvil/offline y revisión humana. | Menor tiempo inicial; verificar derechos y técnica. |
| 6. Formulario | Versión mínima revisada; elegibilidad antes de pagar. | Evita cobrar por servicio inviable y recoger datos innecesarios. |
| 7. Fotos/retención | Fotos proporcionales al propósito, sin cara cuando sea posible; frecuencia justificada. | «Cada cuatro semanas» y «90 días» son propuestas, no plazos científicos o legales universales. |
| 8. Software laptop | Confirmar cuál es y sus integraciones reales. | No asumir API ni automatización. PDF es una entrega distinta del plan estructurado. |
| 9. Cifrado | E2EE si se conserva la promesa de inaccesibilidad del servidor, con diseño/revisión/recuperación previos. | No sustituir por cifrado del proveedor manteniendo la misma promesa. R2 sí tiene cifrado en reposo [S20]. |
| 10. Precios | Calcular margen y tiempo de atención antes de fijarlos. | El costo principal aquí puede ser el trabajo humano, no IA. |
| 11. Coach y códigos | Preservar lo comprado y documentar transición por separado. | No quitar WhatsApp o créditos previamente prometidos. Revisar códigos en tiendas antes de reactivarlos. |
| 12. Diario nube | Mantenerlo fuera de la nueva central si así se decide; no prometer restauración no probada. | Exportación validada y pruebas de respaldo; sin sincronización entre plataformas implícita. |
| 13. Revisores | Nutricionista para dietas, profesional competente para rutinas, abogado por mercados y auditor de seguridad para datos reales. | Son revisiones distintas. La disponibilidad de un profesional no acredita que ya haya revisado el contenido. |

## 5. Arquitectura mínima y estados que Claude debe documentar

1. Contador local separado de la cuenta comercial; no alterar cálculos ni base dominicana por esta ampliación.
2. Usuario interno estable y sesiones servidor revocables. Restauración comercial separada de restauración de SQLite.
3. Registro inmutable de compras/ajustes con transacción única, estado y entorno. La misma compra no genera dos rondas.
4. Servicio con estados distinguibles: elegibilidad, compra pendiente, pagado, formulario pendiente, revisión, entregado, activo, finalizado, reembolsado y borrado. Definir transiciones, no solo etiquetas de UI.
5. Entrega estructurada versionada. Activar una versión nueva atómicamente después de verificar todos los recursos; mantener disponible la anterior si falla una descarga. Las comidas históricas conservan su snapshot.
6. Cola local persistente y transaccional, asociada a cuenta, UUID y operación. La confirmación del servidor se almacena antes de retirar la operación. Logout/cambio de cuenta no envía datos del usuario anterior.
7. Archivos privados separados de metadatos. D1 para referencias/estado y almacenamiento de objetos privado para fotos/PDF como opción de arquitectura; no se afirma que R2 ya esté configurado.
8. Borrado como proceso con estado, fallos/reintentos y confirmación. Impedir resurrección por respaldo o dispositivo antiguo.
9. Formularios, fotos y medidas no se usan en IA, publicidad ni analítica de contenido. Si se conserva WhatsApp, los mensajes prellenados contienen solo solicitud genérica/identificador opaco, sin diagnóstico ni foto automática. La comunicación que el cliente haga voluntariamente fuera de la app requiere explicación propia.

No hace falta un nuevo chat dentro de la app para resolver esto. Tampoco se necesita añadir suscripciones auto-renovables, diagnóstico por foto, recetas fit, redes sociales ni IA para interpretar PDFs.

## 6. Pruebas de aceptación necesarias, aún NO ejecutadas

| Área | Prueba | Resultado requerido |
| --- | --- | --- |
| Autorización | Usuario A intenta leer/borrar foto, PDF y formulario de B; coach sin permiso usa ID ajeno. | Denegado sin filtrar contenido. |
| Claves | Cambiar clave pública de destinatario; alterar ciphertext, nonce o metadatos ligados. | No descifra ni acepta contenido manipulado; no cambia destinatario silenciosamente. |
| Recuperación E2EE | Pérdida de laptop; recuperación con respaldo; rotación y revocación de miembro. | Procedimiento reproducible y limitaciones documentadas. |
| Panel | Texto con etiquetas/script en campos, nombres y notas; sesión caducada; CSRF según autenticación. | Sin ejecución ni acción no autorizada. |
| Compras | Pendiente, cancelación, webhook repetido, eventos fuera de orden, caída DB, compra sin callback. | Una compra válida = un derecho; reconciliación sin doble cobro ni doble ronda. |
| Restauración | Reinstalar, segundo dispositivo, iOS/Android con cuenta correcta; cambio de proveedor/login. | Recupera lo prometido; no transfiere al usuario equivocado. |
| Vencimiento | Cambiar reloj/zona, modo avión, reembolso y reconexión. | Cumple la política offline definida; no promete revocación inmediata sin red. |
| Sincronización | Cerrar proceso antes/después de confirmación; reenvío; marcar/desmarcar desde dos dispositivos. | Sin pérdida, duplicación ni resurrección. |
| Borrado | Borrar con dispositivo offline y restaurar backup anterior; servidor parcialmente caído. | No reingesta datos borrados; informa pendiente hasta confirmación. |
| Offline | Plan completamente descargado; recurso incompleto; migración SQLite fallida; poco espacio. | Versión previa utilizable y datos íntegros; no activa plan parcial. |
| Privacidad | Inspección de tráfico, logs, EXIF, archivos temporales y SDK de anuncios/crashes. | Sin fotos/salud/secretos fuera de destinatarios declarados. |
| Nutrición | Alergias, unidades kg/lb/cm, gramajes crudos/cocidos, suma diaria, cambios de receta y «Lo comí». | Dietas revisadas, cantidades coherentes y snapshots históricos preservados. |
| Rutinas/UX | Animación y técnica revisadas; movimiento reducido; lector de pantalla; letra grande; español/inglés. | Contenido usable y sin controles recortados; no se afirma calidad sin probar. |

## 7. Costo y viabilidad sin inventar precios

No se especifican precios, volumen, horas ni comisiones contractuales de RevenueCat; no puedo confirmar rentabilidad.

Margen por plan = ingreso neto real de tienda − costos variables de servidor/proveedor − devoluciones esperadas − (horas de trabajo × valor por hora).

Horas = evaluación + elaboración + revisiones + WhatsApp + incidencias. Cupo máximo se calcula con horas disponibles para este servicio y carga por cliente. Son fórmulas de planificación, no cifras observadas. Esta ampliación no necesita IA: no enviar fotos corporales a Claude para automatizar la evaluación.

## 8. Lo que no se pudo verificar

- Código y configuración actuales, versiones instaladas de Expo/React Native/RevenueCat, seguridad del panel y servidor en producción.
- Política de privacidad real, formularios finales, dietas, ejercicios y licencias.
- Restauración real de SQLite, archivos y claves; migraciones y tareas de fondo en dispositivos.
- Cuenta de desarrollador y entidad jurídica, inscripción/comisión efectiva y catalogación final de cada producto.
- Elegibilidad clínica ni habilitación profesional de quienes prestan el servicio en cada mercado.
- Aplicabilidad jurídica definitiva y conservación legal/fiscal concreta; revisión por abogado pendiente.
- La FAQ de la Fiscalía de Washington no pudo abrirse; se consultó directamente la ley oficial. El contenido dinámico de la API de exclusión de respaldo de Apple no se recuperó; su uso concreto requiere documentación/API instalada y pruebas.
- No se ejecutaron pruebas de seguridad, tiendas, carga, nutrición, accesibilidad ni builds.

## 9. Cinco cambios prioritarios a la propuesta

1. Definir seguridad y privacidad completas: destinatarios, claves, panel, permisos por objeto, almacenamiento local, inventario, incidentes y borrado que no pueda revertir una cola antigua.
2. Reordenar elegibilidad y consentimiento antes del cobro; definir entrega, activación, duración, renovaciones, soporte y migración de derechos Coach.
3. Especificar compras verificadas e idempotentes y recuperación por cuenta; no usar un entitlement permanente como vencimiento de rondas.
4. Reescribir offline/respaldo/sincronización con límites reales, conflictos, versiones y pruebas nativas; eliminar la garantía no demostrada del respaldo del teléfono.
5. Validar plantillas/rutinas y revisar privacidad/tiendas/mercados con los profesionales correspondientes; reponer las fases A–D con entregables y pruebas antes de implementar datos reales.

## 10. Fuentes oficiales y documentación primaria

Consultadas el 3 de octubre de 2026. Las políticas cambian: volver a comprobarlas antes de publicar. En esta auditoría se resumen las fuentes; no se copian textos largos.

- **S01 Apple, App Review Guidelines**, apartados 3.1, 5.1.1, 5.1.3 y 1.4: https://developer.apple.com/app-store/review/guidelines/
- **S02 RevenueCat, Non-Subscription Purchases**, soporte y advertencia de entitlements: https://www.revenuecat.com/docs/platform-resources/non-subscriptions
- **S03 Apple, tipos de IAP**: https://developer.apple.com/help/app-store-connect/reference/in-app-purchases-and-subscriptions/in-app-purchase-types/
- **S04 Apple, Small Business Program**: https://developer.apple.com/app-store/small-business-program/
- **S05 Google, Service fees**, condiciones y tablas regionales/programas: https://support.google.com/googleplay/android-developer/answer/112622?hl=en
- **S06 Android, Auto Backup**, alcance, cuota y condiciones: https://developer.android.com/identity/data/autobackup
- **S07 Google, account deletion**, recurso web, retención y terceros: https://support.google.com/googleplay/android-developer/answer/13327111?hl=en
- **S08 Apple, account deletion**: https://developer.apple.com/support/offering-account-deletion-in-your-app/
- **S09 OWASP, Cryptographic Storage Cheat Sheet**: https://cheatsheetseries.owasp.org/cheatsheets/Cryptographic_Storage_Cheat_Sheet.html
- **S10 RevenueCat, Webhooks**, autenticación y duplicados: https://www.revenuecat.com/docs/integrations/webhooks
- **S11 Google, Health apps declaration**, categorías nutrición/fitness: https://support.google.com/googleplay/android-developer/answer/14738291?hl=en
- **S12 Google, User Data**: https://support.google.com/googleplay/android-developer/answer/10144311?hl=en
- **S13 Google, permisos sensibles y fotos**: https://support.google.com/googleplay/android-developer/answer/16558241?hl=en
- **S14 RD, Ley 172-13**, PDF oficial DIGEMAPS, especialmente arts. 13, 75–78 y 80; interpretación por abogado: https://digemaps.gob.do/descargas/69/leyes/34831/ley-num-172-13.pdf
- **S15 Washington, My Health My Data**, alcance, consentimiento y borrado: https://app.leg.wa.gov/RCW/default.aspx?cite=19.373.010 ; https://app.leg.wa.gov/RCW/default.aspx?cite=19.373.030 ; https://app.leg.wa.gov/RCW/default.aspx?cite=19.373.040
- **S16 RGPD**, arts. 3, 6, 9, 17, 32 y capítulo V; no implica automáticamente DPO/DPIA en toda app: https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng
- **S17 HHS, Covered Entities and Business Associates**, criterio HIPAA: https://www.hhs.gov/hipaa/for-professionals/covered-entities/index.html
- **S18 FTC, Complying with Health Breach Notification Rule**, aplicabilidad condicionada: https://www.ftc.gov/business-guidance/resources/complying-ftcs-health-breach-notification-rule-0
- **S19 RevenueCat, Restoring Purchases**, cuentas y transferencias: https://www.revenuecat.com/docs/getting-started/restoring-purchases
- **S20 Cloudflare, R2 data security**, cifrado del proveedor distinto de E2EE: https://developers.cloudflare.com/r2/reference/data-security/

## Instrucción final para Claude

Corrige primero la propuesta con E01–E12 y documenta V01–V17. No marques un riesgo resuelto sin evidencia. Entrega una especificación corregida, transiciones de estado, modelos de datos, inventario de privacidad y fases en texto. Conserva el contador local, base dominicana, historial y derechos ya vendidos. Los prototipos pueden usar datos ficticios. Antes de habilitar ventas y fotos reales, entrega pruebas reproducibles y resultados separados de lo pendiente. No despliegues ni publiques por esta auditoría.
