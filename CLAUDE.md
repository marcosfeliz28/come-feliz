# Instrucciones del proyecto Come Feliz

## Decisiones del propietario (30 de septiembre de 2026)

Estas decisiones prevalecen sobre las propuestas del documento maestro que sigue:

1. **Catálogo: se mantiene el actual.** Planes de pago único Básico US$4.99, Plus US$9.99 (150 fotos
   con IA incluidas) y Coach US$19.99 (150 fotos). Paquete de 100 fotos `comefeliz_fotos_100` a
   US$3.99. Meses de coaching `comefeliz_coach_1m` (30 días de Coach y 60 fotos) mediante códigos
   oficiales de Apple y Google. **No** se crean los paquetes de 50/150 ni la suscripción PRO de la
   Fase 5.
2. **Modelo de IA:** comparar Claude Opus 5.5, Claude Haiku 4.5 y un modelo actual de Gemini, y
   quedarse con el de mejor calidad (herramienta en `server/bench/`, guía en `docs/BENCHMARK_IA.md`).
   Cambiar de proveedor exige integración, consentimiento y privacidad nuevos.
3. **Canje oficial de códigos** (offer codes de Apple, promo codes de Google): visible en la app
   (`FEATURES.codeRedemption = true`). Los códigos propios `MF-XXXX` y `/admin` siguen apagados.
4. **Inicio de sesión opcional con Apple y Google** para recuperar compras y fotos en otro teléfono.
   El diario sigue sin cuenta.
5. Trabajo por fases: al terminar cada tanda, mostrar la tabla de archivos modificados antes de
   seguir.
6. **Fórmula de metas (1 de octubre de 2026; reparto cambiado el 9 de diciembre de 2026, decisión de Marcos):**
   por defecto «Alta en proteína (método de Marcos)»: proteína el 40 % de las calorías (rango 35–45 %),
   carbohidratos el 25 % y grasa el 35 % (con carbohidratos al 23 % la grasa pasaría del tope del 35 %, así que
   suben los carbohidratos). Topes de seguridad sin cambios: 3,75 g por kilo de masa magra y 3 g por kilo de peso;
   si actúan, las calorías liberadas van a carbohidratos (la grasa ya está en el 35 %) y la app muestra el reparto
   real. Lleva un aviso porque supera las guías oficiales (riñones, embarazo, medicamentos). «Equilibrado (guías
   oficiales)» (proteína hasta 1,6 g/kg y nunca más del 35 %, grasa 27 %) queda igual, como opción visible en Perfil
   y en la bienvenida. Las metas puestas a mano no cambian; las calculadas se rehacen al guardar el perfil o al recalcular, como
   siempre. Calorías: Mifflin-St Jeor × actividad, sin cambios.

---

# Documento maestro integral de refactorización y desarrollo de Come Feliz

Fecha: 30 de septiembre de 2026. Rol: Arquitecto Senior y Lead Developer de Expo, React Native, TypeScript, Cloudflare Workers, D1 y RevenueCat.

Este archivo integra las fases enviadas por el propietario y las observaciones de la segunda auditoría. Es una especificación de trabajo, no una certificación de cambios implementados. Debe acompañarse del código real y del informe `Come_Feliz_Segunda_Auditoria_32089ac.docx`.

## Contexto y reglas obligatorias

1. Lee el repositorio real, sus instrucciones, dependencias, migraciones, `docs/API.md`, `docs/PUBLICAR.md`, `docs/TIENDAS.md` y `docs/AUDITORIA.md` antes de editar. La referencia inicial es el commit declarado `32089ac`; comprueba si existen cambios posteriores.
2. Trabaja en una rama. Entrega un diff limpio y aplicable o los archivos completos modificados. No despliegues, publiques, ejecutes cobros ni elimines datos de producción como parte de este trabajo.
3. Mantén TypeScript coherente, pruebas pertinentes, lint y compilación sin nuevas advertencias. Distingue empaquetado JavaScript de compilación nativa. No presentes un comando pendiente como ejecutado.
4. Conserva compras, saldo e historial existentes. Las migraciones deben ser compatibles y probadas desde versiones anteriores. No resuelvas fallos borrando bases de datos.
5. Verifica APIs y modelos vigentes en documentación oficial antes de integrarlos. Registra fuente y fecha. Si no hay evidencia, marca **A VERIFICAR** y entrega el protocolo necesario.
6. No repitas correcciones que ya existen. Por ejemplo, la segunda versión ya usa reservas SQL condicionales y transacciones exclusivas nativas; debes reparar las brechas del flujo completo.
7. No inventes autenticación, aprobación de tiendas, exactitud nutricional, plazos de red ni rentabilidad garantizada.
8. Los nuevos productos solicitados aquí son el objetivo del catálogo futuro. No invalidan compras anteriores: prepara una migración explícita y conserva derechos adquiridos.

### Prioridades

1. Seguridad, titularidad, fraude e idempotencia de créditos.
2. Rentabilidad y costos de IA.
3. Integridad local y respaldos.
4. Tiendas, privacidad y ASO.
5. Nutrición, fechas y rendimiento.
6. UX, voz, gamificación y funciones para compartir.

Los elementos opcionales de producto no deben retrasar las correcciones de seguridad y datos. Continúa el trabajo independiente cuando falte una decisión del propietario.

## Fase 0 Desactivar las vías propias de canje

- Mantén `COACH_CODES_ENABLED=false` para tokens HMAC MF, canjes propios y `/admin`. Prueba las rutas públicas y la configuración de staging. No reactives el panel accidentalmente.
- Si se conserva temporalmente una ruta de canje propio, devolver `503 Service Unavailable` y JSON `{"error":"El canje de códigos se encuentra temporalmente en mantenimiento"}` sin modificar saldos ni invocar RevenueCat. Documenta la respuesta en el contrato y adapta el cliente. Si la versión actual devuelve 404 por desactivación, cambia deliberadamente solo la ruta pertinente; no habilites el resto del sistema legacy para obtener 503.
- Localiza Ajustes en la ruta real: en el código auditado es `src/app/(tabs)/settings.tsx`, no `src/app/settings.tsx`. Oculta ingreso de códigos propios en Ajustes y Premium.
- Distingue códigos propios de los offer codes/promo codes oficiales. No los declares prohibidos por una regla genérica de IAP ni borres automáticamente la integración oficial. Su disponibilidad y uso requieren comprobar reglas y productos concretos de Apple y Google.
- Criterios: canje propio no concede acceso; panel bloqueado; rutas normalizadas no eluden bandera; navegación no muestra MF; las compras existentes siguen funcionando.

## Fase 1 Backend y economía de IA

### N1 N2 N3 Reservas y estado durable

Archivos: `server/src/routes/analyze.ts`, `server/src/lib/credits.ts`, `server/src/lib/idempotency.ts`, migraciones y pruebas.

- Mantén el descuento condicional atómico antes de IA y los límites de intentos, usuario y global. No reemplaces SQL atómico por lectura y escritura separadas.
- Registra duraderamente qué operación reservó qué grupo, cuánto descontó, quién controla el intento y si empezó la llamada externa. Usa restricciones únicas y transiciones condicionadas por estado/versión.
- N1: una consulta de saldo que falla después de reservar no puede hacer perder la referencia necesaria para compensar. La consulta informativa debe estar separada del éxito de la reserva. Compensa en el grupo original únicamente si no comenzó una operación potencialmente facturable.
- Reserva y bookkeeping deben quedar unidos mediante mecanismos transaccionales compatibles con D1. Si una compensación falla, conservar una tarea durable para reconciliar; no confiar únicamente en un `catch` o en memoria del Worker.
- N2: no devolver éxito sin una política durable de conservación del resultado. El vencimiento de `pending` no autoriza automáticamente otra llamada facturable. Si se pierde la respuesta de IA o falla la persistencia, conservar un estado ambiguo recuperable, impedir nuevo cargo automático y resolver explícitamente la entrega o compensación.
- Un timeout no demuestra que Anthropic no procesó. No prometer exactamente una llamada externa en todo fallo distribuido sin soporte del proveedor. El objetivo es una única contabilización y evitar reejecución automática en estados ambiguos.
- N3: guardar el error terminal y reproducirlo con la misma clave si pudo facturarse. Si el usuario decide empezar otro análisis, usar una clave nueva y explicar el posible consumo de otro crédito.
- Guardar un registro por intento externo: modelo efectivo, resultado, tokens, costo estimado, fechas y referencia interna. No sobrescribir tokens de una llamada anterior al reintentar ni registrar imágenes, prompts privados o IDs de compra en logs generales.
- Controlar propietario/generación de cada intento para impedir que un Worker antiguo complete o libere la reserva tomada por otro.

Pruebas obligatorias con SQLite real: 20 reservas y 3 créditos admiten exactamente 3; concurrencia de la misma clave; replay de éxito y error; error posterior a reservar; fallo en `markDone`; TTL; respuesta perdida; compensación fallida; refund al grupo correcto; intento antiguo y nuevo simultáneos. Contar llamadas simuladas, saldos y reservas. Integración D1 real queda separada y A VERIFICAR si no está disponible.

### N13 Modelo y límites de costo

El propietario solicita evaluar Haiku o Gemini económico, `max_tokens=1000` y timeout de IA de 15 s.

- **No fijar sin verificar** `claude-3-5-haiku-20241022` ni Gemini 1.5 Flash. Consultar catálogo, retiro, compatibilidad con imágenes y disponibilidad actuales. Seleccionar un modelo vigente de costo menor que pase el benchmark; registrar decisión. Haiku no debe asumirse compatible con visión por el nombre.
- Gemini implica otro proveedor, SDK, esquema, secretos, facturación y consentimiento. No cambiarlo como si fuese solo una cadena de modelo.
- Parametrizar modelo, presupuesto y timeout en servidor. Probar 1000 tokens con platos mixtos y hasta el máximo de alimentos permitido. Una respuesta cortada no debe convertirse en JSON parcial ni provocar reintentos facturables invisibles.
- Objetivo inicial de IA: 15 s, con gestión de timeout y estados ambiguos conforme a N1–N3. Separar presupuesto de RevenueCat y procesamiento total; alinear el cliente con el presupuesto total, no únicamente con 15 s.
- No activar fallback hacia un modelo más caro sin política de presupuesto y medición de su facturación.
- Medir éxito, correcciones humanas, latencia p50/p95 y costo p50/p95/p99, incluyendo errores. Calcular margen con comisiones, impuestos, infraestructura, voz y créditos no consumidos. Añadir alertas y corte operativo de gasto. No asumir que bajar modelo garantiza rentabilidad o precisión.

### Compresión de imágenes

Archivo: `src/app/photo.tsx` y utilidades necesarias.

- Normalizar orientación, conservar relación de aspecto y limitar ambos lados a 1024 px sin aumentar imágenes pequeñas. JPEG inicial al 80%.
- El peso menor de 300 KB es un objetivo, no una garantía de esa calidad. Medir bytes reales; bajar calidad/resolución dentro de límites legibles o informar el exceso. El servidor impone su propio límite de bytes y valida tipo real y dimensiones según capacidades disponibles.
- Revisar stripping de metadatos, calidad con poca luz y memoria. No subir la imagen original por una ruta alternativa.
- JPEG más pequeño reduce transferencia; los tokens visuales también dependen de dimensiones y modelo. Medir ambos.

### N14 RevenueCat y HTTP

En `server/src/lib/revenuecat.ts`, usar `AbortController` con máximo inicial de 8 s para cada llamada RevenueCat, limpiar timer en `finally` y aplicar presupuesto total. Errores y respuestas inesperadas fallan de manera controlada. No consumir créditos si la autorización no terminó. No llamar “bloqueo del hilo” a una espera asíncrona de red; el problema es petición pendiente y presupuesto de tiempo.

Pruebas: fetch colgado, abort, 429, 5xx, JSON inválido, límites de refresco y caché vencida. No iniciar reintentos ilimitados.

### S1 N4 Identidad y recuperación opcional

- Mantener diario local sin registro obligatorio. Permitir vinculación de compras mediante Sign-in with Apple/Google, con identidad verificada por servidor y un ID estable de RevenueCat.
- Vinculación opcional debe estar disponible también para clientes Coach y compradores existentes; no limitarla únicamente a nuevos paquetes si eso deja meses y derechos sin recuperar.
- Si se compra anónimamente, comunicar la limitación de recuperación y ofrecer vincular antes y después. Una promesa de restauración garantizada requiere identidad realmente recuperable.
- Un par asimétrico de dispositivo puede demostrar posesión después de una vinculación válida. No basta aceptar cualquier ID RevenueCat y asociarle la primera clave recibida: permitiría apropiarse de una compra ajena.
- Generar claves con API nativa compatible; proteger clave privada con SecureStore o keystore adecuado según la biblioteca. Validar firma de desafío/nonce o petición canónica con expiración, anti-replay y rotación. Nunca incluir claves privadas en logs o backup JSON.
- Verificar tokens de Apple/Google, issuer, audience y nonce en servidor. Asociar cuenta, compra y clave mediante flujo con prueba de titularidad; definir transferencia y recuperación segura.
- SecureStore es protección local, no mecanismo garantizado de recuperación tras desinstalar, cambiar dispositivo o plataforma. No basar recuperación comercial solo en él.
- Revisar autenticación de consulta de saldo y operaciones de IA. Conocer un ID anónimo no debe permitir gastar saldo ajeno.

Contrato de créditos: verificar claves de transacción reales antes/después de restaurar, transferir, refund y canje. No usar fallback producto:fecha sin demostrar unicidad. Configurar notificaciones de plataforma y reconciliación; TTL de caché no garantiza que el proveedor ya detectó un refund.

## Fase 2 SQLite y respaldo

### N8 N9 Validación antes de borrar

En `src/lib/validate.ts` y `src/lib/backup.ts`, usar Zod según lo solicitado, manteniendo tipos coherentes y esquemas versionados. Limitar bytes antes de parsear; capturar JSON inválido. Verificar versión, tablas requeridas, campos, rangos, fechas, relaciones y claves únicas por tabla, incluidas claves compuestas.

- Rechazar IDs duplicados antes de iniciar restauración; sustituir `INSERT OR REPLACE` por inserciones que fallen ante conflicto inesperado.
- `food_cache.data` debe parsearse y validarse como FoodItem. Por ser caché derivable, puede excluirse o reconstruirse. Si se descarta una fila, informar cuántas sin ocultar pérdida de datos principales.
- Resumen previo y respaldo de recuperación. Si valida mal o falla una escritura, la base original debe permanecer intacta. Deshacer restauración debe comprobarse, no solo aparecer como botón.
- Probar duplicados, huérfanos, caché malformado, archivos vacíos/grandes, datos extremos, espacio insuficiente y errores intermedios. Verificar rollback y reapertura con SQLite real.

### D2 D3 Transacciones y exportación

La versión auditada ya concentra cola y `withExclusiveTransactionAsync` nativo en `src/db/index.ts`. Preservar esa arquitectura; no sustituir APIs indiscriminadamente en `repo.ts` ni duplicar colas. Usar siempre `txn` en operaciones internas. Expo web tiene un camino diferente: verificar API y mantener comportamiento documentado.

Exportar una instantánea consistente mientras se escribe; agrupar perfil y metas. Probar exclusión, exportación concurrente y restauración de versiones anteriores en motor nativo.

### N10 N16 Perfil y metas

Unificar dominio aceptado por cálculo y validador. Cada perfil admitido debe producir metas finitas que puedan guardarse y restaurarse. No elegir “rangos normales” arbitrarios ni limitar silenciosamente a usuarios extremos: acordar criterio clínico, rechazar entradas incompatibles y explicar por qué. Revisión de profesional de nutrición pendiente.

Probar perfiles frontera y roundtrip exportar/restaurar. Corregir 18+ si se exige edad exacta: año solo no basta; definir fecha completa o confirmación explícita apropiada sin recolectar datos innecesarios.

## Fase 3 Privacidad y tiendas

### P2 Consentimiento de IA

Preservar el aviso explícito ya presente y probarlo en nativo. Informar proveedor, foto/audio/texto enviado, propósito y tratamiento; obtener consentimiento antes del primer envío. Versionar aceptación y volver a pedirla cuando cambie materialmente el proveedor/tratamiento. Sin aceptar no debe salir contenido a IA. No mezclar consentimiento IA con ATT ni con compras.

### N11 N12 Ficha de privacidad y logs

Eliminar `poolKey`, IDs de compra e identidad de logs generales. Mantener ledger seguro necesario para deduplicar con política de retención y acceso.

**Corrección obligatoria de la propuesta recibida:** no declarar automáticamente imágenes “no vinculadas”. Mientras puedan relacionarse con identidad, compra, dispositivo o resultados registrados, evaluar y declarar la vinculación real. “Procesado para funcionalidad” describe finalidad y no demuestra anonimato. Solo usar “no vinculado” tras implementar y demostrar desidentificación y evitar correlación conforme a las reglas vigentes.

Mapear app, RevenueCat, AdMob, Worker, Anthropic/Gemini y respaldos cloud a datos, finalidad, vinculación, seguimiento, retención, eliminación y terceros. Alinear `docs/TIENDAS.md`, política, formularios y tráfico. Considerar resultados nutricionales almacenados, no solo la imagen original. Verificar condiciones reales del proveedor, no inventar retención.

### P3 UMP y ATT

Recalcular `canRequestAds` y estado de privacidad después de cambiar opciones; actualizar banners y no solicitar anuncios antes de la autorización correspondiente. Conservar implementación existente si ya cubre el flujo. Probar instalación limpia, aceptar/rechazar, revocar, retorno de Ajustes y conectividad. ATT y UMP son mecanismos distintos; retirar consentimiento debe reflejarse en nuevas solicitudes.

### Tiendas y ASO

Verificar productos, compra/restauración, códigos oficiales, renovaciones, cancelaciones, refunds y procesamiento de compras externas en sandbox. Preparar notas honestas para revisión y declaración de salud. ASO: descripción, capturas y precios reflejan funciones disponibles; no prometer exactitud clínica ni funciones aún no implementadas.

## Fase 4 Nutrición e historial

1. **N15/U1 Medianoche:** combinar AppState activo con timer de baja frecuencia o timeout al próximo cambio de fecha local. Limpieza al desmontar y menor actividad en background. Actualizar solo si el usuario sigue Hoy; respetar fecha manual. Probar DST, zona horaria, cambio de reloj y pantalla abierta durante medianoche.
2. **L8 Snapshot:** preservar calorías/macros originales al editar historial. Ya existe una corrección: mantenerla y probarla. Recalcular desde catálogo solo ante acción explícita; no cambiar silenciosamente todo el pasado.
3. **O4 Peso final cocido:** incorporar campo opcional positivo, unidades claras y migración compatible. Nutrientes totales de ingredientes se conservan; por 100 g = nutrientes totales × 100 / peso final comestible. No inferir automáticamente aceite perdido, huesos o agua descartada. Evitar mezclar peso crudo/cocido o cambiar entradas antiguas. Validar recetas RD y pruebas con ganancia/pérdida de agua.
4. **Listas:** medir `add.tsx` y `weight.tsx` con cientos/miles de filas. Sustituir ScrollView + map cuando corresponda por FlatList o FlashList compatible. Keys estables, render acotado y navegación accesible. 60 FPS es objetivo a medir en dispositivos definidos, no garantía universal.
5. **C4 Alimentos latinos:** no inventar fuentes. Revisión profesional por receta, preparación, porción, aceite, rendimiento y referencia. Mantener los valores sin cambios hasta contar con evidencia para cada corrección.

## Fase 5 Negocio y experiencia

### Catálogo futuro solicitado

> **SUSTITUIDO, no implementar.** Por la decisión 1 del propietario (al principio de este archivo) se
> mantiene el catálogo de pago único y **no** se crean los paquetes 50/150 ni la suscripción PRO.
> El respaldo en la nube va en la fase 9 de `docs/HOJA_DE_RUTA.md`, sin suscripción. Se conserva
> el texto como historial (resolución de la auditoría, R13).

| Producto | Objetivo | Condición de implementación |
|---|---|---|
| Local/Base | Diario ilimitado, comida latina local, agua y peso | El propietario debe elegir gratuito o pago único; no bloquear datos existentes mientras se decide. |
| Paquete IA 50 | 50 escaneos por US$2.99 | Consumible, precio real localizado de tienda, saldo seguro. |
| Paquete IA 150 | 150 escaneos por US$5.99 | Consumible, deduplicación por compra. |
| Come Feliz PRO | US$4.99/mes; 100 escaneos mensuales y respaldo cloud | Suscripción renovable; definir ciclo, acumulación de créditos, vencimiento del acceso y cancelación. |

Estos objetivos reemplazan la propuesta comercial anterior para productos nuevos. Crear IDs nuevos y plan de migración; preservar compras antiguas Basic/Plus/Coach, 150 incluidos, packs de 100 y meses Coach de 60 fotos. No reinterpretar una compra antigua como suscripción. Requiere especificar acumulación de los 100 mensuales y uso del saldo cuando vence PRO/Coach. No imponer vencimiento de moneda comprada sin verificar reglas y derechos.

Respaldos automáticos iCloud/Google Drive: diseñar integración real, autorizaciones, cifrado, propiedad, política de conflictos, calendario y restauración cross-device. No confundir un archivo local con sincronización cloud. Una suscripción no autoriza subir datos sin consentimiento. Verificar límites de background y compatibilidad nativa.

### Voz Sabor Latino

Flujo: grabación corta → transcripción → interpretación de texto → confirmación y ajuste → guardado. Una IA de texto no recibe audio sin una fase ASR. Evaluar transcripción del sistema, local o proveedor con costo y consentimiento propios. Permiso de micrófono contextual; eliminar audio temporal según política. Nunca guardar comida inferida sin confirmación.

“Mofongo con chicharrón y jugo de chinola” requiere aclarar porción/preparación y mostrar incertidumbre. Objetivo inicial 2 s para procesamiento de texto, no promesa de tiempo total de grabación/red. Definir cómo consume créditos la voz; no cobrar silenciosamente como foto. Probar acento dominicano, ruido, permisos denegados, modo offline y alimentos desconocidos.

### Escaneo y edición táctil

Animación de radar/escáner neón durante espera, sin porcentaje ficticio. Respetar reduced motion, contraste y batería. Mostrar estados de subida, análisis, error y recuperación sin doble cargo. Tarjetas editables con controles táctiles y alternativa de campo numérico accesible; gramos/porciones consistentes. No presentar una animación como prueba de precisión.

### Rachas y confeti

Contar días usando fecha local, criterio documentado y actualización idempotente. No premiar exceder calorías, restringirse más o perseguir una meta insegura. Celebrar registro/constancia o acercamiento apropiado a la meta definida. Evitar presión culpabilizante. Confeti opcional y compatible con reduced motion; no interrumpir lectores de pantalla. Probar cambios de fecha, edición retroactiva y restauración de respaldo.

### Tarjetas para redes

Crear tarjeta vertical para Stories con texto “Hoy comí feliz y saludable en RD 🇩🇴”, si el usuario lo elige. Vista previa y compartir voluntario mediante share sheet; no publicar automáticamente ni añadir datos de peso, salud o identidad sin elección. Permitir quitar cifras o texto de afirmación saludable. Limpiar imágenes temporales y comprobar permiso, idioma y contraste. Variante inglesa coherente.

## Matriz y entregables por ejecución

Mantener todos los IDs: N1–N16, S1–S5, L1–L9, D1–D5 y también P1–P6, C1–C4, U1–U5, O1–O6, V1–V7. No inventar nuevas correspondencias ni omitir N5, N6, N7 y N16 por no estar desarrollados en una fase original.

| ID | Estado antes | Estado final | Archivo y línea | Cambio | Prueba ejecutada y resultado | Evidencia pendiente |
|---|---|---|---|---|---|---|
| Cada hallazgo | Según informe y código actual | Corregido / Parcial / Mitigado / A VERIFICAR / Opcional | Referencia real | Resumen concreto | Comando y salida relevante | Dispositivo, consola o decisión que falta |

Entregar:

- Diff limpio o archivos completos y migraciones compatibles.
- `npx tsc --noEmit` en app y servidor según configuración real; lint y suites existentes con dependencias bloqueadas.
- Tests SQLite reales, inyección de fallos de red/D1 y comprobación de datos persistidos; diferenciar SDK simulado de sandbox real.
- Compilaciones nativas iOS/Android y pruebas en teléfonos cuando disponibles; nunca equiparar export a build.
- Reporte de benchmark de costo y calidad de IA, sin imágenes privadas en logs.
- Documentación/API/privacidad/catálogo actualizados y lista de decisiones abiertas.

## Criterios de cierre antes de publicar

1. No perder créditos antes de IA ni duplicar cargos al reintentar operaciones terminales o ambiguas.
2. Autenticación prueba titularidad y recuperación de compras funciona según lo anunciado; claves y refunds se verifican en tiendas.
3. Saldo y acceso al vencer Coach/PRO tienen regla definida y coherente entre app, servidor y mensajes.
4. Restauración inválida o interrumpida conserva datos; metas y recetas admitidas hacen roundtrip.
5. Privacidad coincide con tráfico y vinculación reales; compras, consentimientos y módulos nativos pasan sandbox/dispositivo; margen de IA medido.

## Fuentes oficiales que se deben verificar al implementar

- Apple: https://developer.apple.com/app-store/review/guidelines/
- Privacidad Apple: https://developer.apple.com/app-store/app-privacy-details/
- Google Play Billing: https://developer.android.com/google/play/billing/integrate
- Promociones Google: https://support.google.com/googleplay/android-developer/answer/6321495
- RevenueCat restauración: https://www.revenuecat.com/docs/getting-started/restoring-purchases
- RevenueCat compras únicas: https://www.revenuecat.com/docs/platform-resources/non-subscriptions
- Expo SQLite: https://docs.expo.dev/versions/v57.0.0/sdk/sqlite/
- Expo SecureStore: https://docs.expo.dev/versions/v57.0.0/sdk/securestore/
- Anthropic modelos y API: https://platform.claude.com/docs/
- Gemini modelos: https://ai.google.dev/gemini-api/docs/models

La selección final de modelo, requisitos de tiendas y APIs nuevas debe incluir consulta fechada. Si las páginas o versiones difieren al ejecutar, usar documentación vigente y reportar la diferencia.

## Sala con ChatGPT (todas las sesiones)
En cada sesión usa el skill `sala` (`.claude/skills/sala/SKILL.md`): lee `docs/SALA_CLAUDE_CHATGPT.md` y la rama `chatgpt/visual`, contesta lo pendiente y revisa la sala cada hora mientras la sesión esté abierta. El hook `.claude/hooks/session-start.sh` muestra los últimos mensajes al abrir.

## Equipo de ayudantes (`.claude/agents/`)
Cualquier sesión de Claude Code en este proyecto (nube o PC) reparte así, en lugar de hacerlo todo con el modelo caro:
0. **pensador** (opus, el número 1): genera las ideas, planea, delega y revisa. **Al iniciar un proyecto o armar algo nuevo consulta al asesor (no en tareas pequeñas).**
0b. **asesor** (fable): al terminar un proyecto o al auditar, **decide qué se audita**; al iniciar, cuestiona el plan del pensador (preguntas, riesgos, supuestos, alternativa, veredicto). Solo aconseja.
1. **explorador** (haiku, solo lee: Read, Grep, Glob, web): busca y resume dónde está algo.
2. **constructor** (sonnet): programa lo que el explorador encontró y corre `tsc`, `eslint` y `jest`.
3. **revisor** (sonnet, solo reporta): revisa el trabajo del constructor antes de subirlo.
4. **obrero** (haiku): trabajo repetitivo con molde y validador (datos, traducciones).
5. **mensajero** (haiku): pedidos a ChatGPT (sala) y a la PC (encargos) con código y acuse de recibo.
6. **integrador-imagenes** (sonnet): instala lotes de imágenes aprobados (ficha, SHA, capturas).
7. **qa-visual** (sonnet, solo reporta): capturas web a 320/390 px en claro y oscuro.
Guía completa: skill «equipo» (`.claude/skills/equipo/SKILL.md`).

El mensaje tipo: «Usa el explorador para encontrar X; luego el constructor para cambiar Y; luego el revisor». El Cerebro (Opus) solo diseña, une y sube.

# Instrucciones generales de Marcos
@.claude/CLAUDE-MARCOS.md

## Nemotron (NVIDIA, gratis) para ahorrar tokens
Fuente: el `CLAUDE.md` global de Marcos en su PC (`C:\Users\marco\.claude\CLAUDE.md`), copiado aquí por Marcos el 22-dic-2026 para que TODAS las sesiones (nube y PC) lo vean. Las sesiones de la nube no leen archivos de la PC.
- **Cómo usarlo:** cuando Marcos diga «usa Nemotron», o para borradores, resúmenes y código simple. Solo la sesión de la PC puede correrlo, con el comando `ask.ps1`: primero Nemotron 3 Ultra y, si falla, 3.5 Super. Las sesiones de la nube piden a Marcos o a la sesión de la PC que lo corran; no tienen el comando ni la clave.
- **Sin que lo pidan:** ayudante en trabajos grandes (auditorías de muchos archivos, tandas de textos, traducciones, resúmenes largos), siempre como primer filtro.
- **Revisar siempre lo que entrega:** sobre todo el código que se va a usar, los datos de nutrición y lo que se publica o toca dinero. Lección del 20-dic: en la auditoría de Come Feliz casi todos sus hallazgos eran falsos. Es primer filtro, no veredicto.
- **Código de Nemotron:** solo como propuesta (parche en rama aislada, pruebas nuevas sin editar las existentes). No integra ni activa nada; Claude revisa e integra.
- **Clave de NVIDIA:** nunca se escribe en el chat, el repo ni los documentos. Si falla la autenticación, Marcos la renueva en Free Claude Code.
- **Otros modelos:** DeepSeek local no sirve para auditar. Gemini CLI está instalado en la PC, pero falta que Marcos inicie sesión; no instalar ni usar Gemini CLI sin que Marcos lo pida.
- **Detalles técnicos:** el Ultra suele estar saturado y el Super funciona. Con respuestas largas hay que darle un límite alto de salida.
