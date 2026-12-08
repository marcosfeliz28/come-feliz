# Contexto obligatorio para la auditoría 440 (Gemini y DeepSeek) · 8-dic-2026

Léelo antes de evaluar. Es lo que el código no dice por sí solo.

## Qué se audita
- **Commit:** candidata-18, `65185ba7` (rama `wt/cand18`). Los paquetes de código de esta carpeta están generados desde ese commit. Si importas el repositorio de GitHub, usa la rama `claude/expo-calorie-counter-app-8ltevm` para los documentos; el código de la candidata está en los paquetes.
- **App móvil:** Expo SDK 57 y React Native 0.86.3, para Android e iOS. Base de datos SQLite local.
- **Servidor:** Cloudflare Worker con D1. No usa R2. Las fotos y los PDF se guardan cifrados en D1.
- **Central de las coaches:** Electron 45.
- **Compras:** RevenueCat, solo dentro de la app (Apple y Google). Las compras están **apagadas** (`plansStore: false`) hasta que existan las cuentas de tienda.
- **Anuncios:** AdMob, solo en la versión gratis. En iPhone se muestra la ventana ATT.
- **IA:** API de Anthropic, usada desde el servidor para el análisis de fotos de comida y el asistente de la Central.
- **Producción hoy:**
  - el servidor tiene un Worker antiguo con las migraciones 0001–0018;
  - las migraciones 0019–0024 están pendientes y ya se ensayaron en local;
  - no hay usuarios ni compras reales;
  - no hay ninguna app publicada en las tiendas.

## Decisiones fijas del propietario
Se pueden señalar sus riesgos, pero no se proponen al revés.
- **Precios de referencia y los 10 planes:**
  - Reto Secado y Reto Aumento: 28 días, 30 USD.
  - Plan completo: 1, 2 o 3 meses por 150, 285 o 330 USD.
  - Plan Glúteos: 128, 242 o 280 USD.
  - Solo rutina y Solo dieta: 1 mes, 70 USD.
- **Herramientas y fotos:**
  - Macros avanzada: 19,99 USD, con 10 fotos IA.
  - Paquete de 30 fotos: 4,99 USD.
  - Versión completa (29,99 USD) y Rutina avanzada (14,99 USD): sin publicar hasta que existan los programas.
- **Planes:**
  - 1 mes son 28 días.
  - Ajuste del plan cada 28 días.
  - Un plan activo da la versión completa y quita los anuncios.
  - Los planes no incluyen fotos IA.
  - Cupo semanal de planes nuevos: configurable, 10 por defecto.
- **Horario:** lunes a viernes de 9:00 a 18:00 y sábado de 9:00 a 12:00 (hora de República Dominicana). Domingo libre.
- **Entrega de los planes:**
  - 2 días laborables, contando los feriados.
  - Hora límite: 18:00.
  - Si el formulario llega el viernes desde las 18:00 o el fin de semana, el lunes es el día 1.
- **Coaches:** Marcos Feliz y Génesis Vargas, «Coach de fitness y de transformación», nunca médicos. Las dos usan la misma clave y ven a todos los clientes para darse soporte.
- **Chat y formulario:**
  - El chat sigue abierto 7 días después de terminar el plan.
  - El formulario de salud se guarda sin límite y se pide de nuevo si tiene más de 6 meses.
- **Contenido gratis:** Rutina es gratis y sin límite de rutinas. El peso, su gráfica, las medidas y las fotos de progreso son gratis.
- **Suplementos:**
  - Solo se muestran las etiquetas «Evidencia fuerte» y «Evidencia moderada», sin frases negativas de evidencia.
  - Las sustancias peligrosas no se pueden marcar «Lo tomo».
- **Navegación:** la barra inferior «5 + Más» no se cambia.
- **Promesas:** nada médico ni «garantizado».
- **Datos:** nunca se borran datos ni compras de un usuario.
- **Base de ejercicios:** RepDB nunca entra en la versión de tienda.

## Ya decidido: no lo repitas como hallazgo nuevo
- **400 propuestas anteriores**, decididas en `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md`, con estados YA EXISTE, APROBADA, RECHAZADA y Lote 1/2/3. Si coincides con una, cita su ID. Si crees que una RECHAZADA debería aprobarse, argumenta con evidencia.
- **Lote 1 y Lote 2:** ya están en la candidata-18.
- **Lote 3:** en curso (exportar, PDF Carta, editor de la Central con lista de alimentos, retirar el canje de códigos, entre otros).

## Evidencia de pruebas reales (teléfono ZTE Z2473, 4 GB)
Informes en la rama `claude/pc-android-qa-20`, `docs/QA_ENCARGO_4x.md`.
- **Memoria:**
  - Antes del arreglo, Android cerraba la app al abrir el PDF o el selector de archivos.
  - Después del arreglo (encargos 45 y 46, sin reiniciar, con Chrome, YouTube y Maps abiertos): PDF 3 de 3 y restaurar 2 de 2 sin cierres.
  - PSS: unos 186 MB al inicio, unos 290 MB en Hoy tras navegar y 258 MB en segundo plano.
- **APK QA:** unos 196 MB (incluye 93 videos propios).
- **Pendiente de probar en el teléfono:** encargos 48 a 50 (teclado al anotar series, TalkBack con gestos reales, 30 minutos de uso y la candidata-18).
- **Pruebas automáticas:** unas 3 300 de la app (jest) y unas 1 000 del servidor (vitest). Hay comprobaciones de la versión de tienda (`verify:store`, `verify:qa-config`).

## Costos conocidos
No hay datos de facturación real, porque todavía no hay usuarios. Para cualquier precio de proveedor, cita la fuente y la fecha. Si no puedes verificarlo, márcalo «supuesto».
- Comisión de las tiendas: 15 % (programa de pequeñas empresas de Apple y Google), sujeto a inscripción.
- Créditos de Higgsfield para generar fotos y videos: es un gasto puntual de producción, no de operación.

## Lo que NO tienes y no debes inventar
- Acceso al servidor de producción, a la base de datos real, a claves o a datos de clientes. No existen clientes.
- Mediciones de arranque, batería o carga más allá de las que figuran arriba. Lo que no se pueda medir con el código se marca **NO VERIFICABLE**.
- Ejecución del código. Tu revisión es estática, salvo que tu entorno te permita ejecutar y lo declares.
