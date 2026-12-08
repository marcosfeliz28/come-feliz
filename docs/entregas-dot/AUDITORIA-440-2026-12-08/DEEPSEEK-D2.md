# DeepSeek · D2 (40/40)

Candidata-18 `65185ba7`; extractos depurados de `e0ee3c10`. [Conversación verificada](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Cierre UTC 2026-12-08T12:28:35.065Z. Bloques oficiales 4, 5, 10 y 11: 031–050 y 091–110. Los dos primeros archivos históricos incluyen D1 en el filename, pero sus IDs pertenecen solo a D2. Transcripción sin normalizar: no interpretar columnas automáticamente. No se ejecutaron pruebas, ni se midieron demanda, latencia o gasto real. Las prioridades sugeridas son del modelo y no implican defectos confirmados.

## 031-035


- [Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura 2026-12-08T12:19:52.447Z, candidata-18 `65185ba7`.
- Se compartió solo un extracto numerado del esquema SQLite local `src/db/schema.ts`, del paquete cribado e0ee3c10 (2,06 KB con instrucciones). No corresponde al esquema Worker/D1. No se ejecutaron consultas. No interpretar posible duplicación o cobertura de claves como defecto confirmado. El modelo aún usa separadores internos.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
031;Modelo de datos;PARCIAL;P2;src/db/schema.ts:11-24 y src/db/schema.ts:51-62;El esquema muestra tablas entries y recipe_items con columnas tipadas y claves primarias y foráneas declaradas; no se ve el resto del esquema ni relaciones completas;Revisar el esquema completo y documentar entidades y relaciones; M; Media; Ninguno
032;Datos duplicados;NO VERIFICABLE;P2;src/db/schema.ts:14-15 y src/db/schema.ts:54-55;No hay evidencia de unicidad ni de normalización de food_key y name entre entries y recipe_items; la posible duplicación no es demostrable con el extracto;Definir si food_key y name deben normalizarse en una tabla de alimentos; M; Baja; Ninguno
033;Índices;PARCIAL;P2;src/db/schema.ts:26-27 y src/db/schema.ts:42 y src/db/schema.ts:62;Se declaran índices en entries date y food_key created_at y custom_foods barcode y recipe_items recipe_id; no hay consultas ni mediciones que confirmen su adecuación;Revisar planes de consulta con EXPLAIN QUERY PLAN en entorno controlado; S; Media; Ninguno
034;Optimización de consultas;NO VERIFICABLE;P2;src/db/schema.ts:26-27;No se incluyen patrones reales de consulta ni mediciones de rendimiento; no se puede evaluar optimización;Falta código de consultas y resultados de EXPLAIN QUERY PLAN; M; Baja; Ninguno
035;Integridad referencial;PARCIAL;P2;src/db/schema.ts:53;Solo recipe_items referencia recipes con ON DELETE CASCADE; no se observa PRAGMA foreign_keys ni otras foráneas ni el esquema de recipes;Verificar PRAGMA foreign_keys en el código de apertura de la base y completar foráneas; S; Media; Ninguno
FIN D1-031-035.
```


## 036-040


- [Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:20:27.273Z; candidata-18 `65185ba7`, paquetes cribados `e0ee3c10`.
- Se compartieron extractos sobre migraciones SQLite y creación de copias, sin ejecutar pruebas. Los dos P1 son parciales según el modelo, no defectos verificados. Contrastar con pruebas/ensayos que el extracto no incluye. El texto original aún tiene separadores internos.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
036;Riesgos de pérdida o corrupción;PARCIAL;P1;src/db/migrate.ts:2-6 y src/lib/backup.ts:146-153;Se observa transacción por migración con reversión de la migración fallida y snapshot consistente en backup; no se cubre corrupción por fallo tras migración aplicada ni restauración;Añadir verificación de integridad periódica y pruebas de restauración; M; Media; Ninguno
037;Migraciones seguras y reversibles;PARCIAL;P1;src/db/migrate.ts:2-6;El comentario indica transacción y user_version con reintento al siguiente inicio; no hay evidencia de migraciones down ni de reversión tras aplicación exitosa;Documentar estrategia de rollback y probar migraciones fallidas; M; Media; Ninguno
038;Política de copias;NO VERIFICABLE;P2;src/lib/backup.ts:146-153;Solo se ve creación de backup como snapshot; no hay evidencia de frecuencia retención destino ni restauración;Falta código de programación retención y restore; M; Baja; Ninguno
039;Comportamiento ante crecimiento;NO VERIFICABLE;P2;src/db/schema.ts:26-27 y src/db/schema.ts:42;Hay índices declarados pero sin mediciones ni volúmenes no se puede evaluar degradación por crecimiento;Falta pruebas de carga y EXPLAIN QUERY PLAN con volúmenes representativos; L; Baja; Ninguno
040;Costo de almacenamiento y consultas;NO VERIFICABLE;P3;package.json:75-78;No hay métricas de tamaño ni costos ni resultados de consultas; no se puede estimar costo ni equiparar SQLite con D1;Falta mediciones de tamaño y planes de consulta en el entorno real; L; Baja; Ninguno
FIN D1-036-040.
```


## 041-045


[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura 2026-12-08T12:25:23.078Z; candidata-18 `65185ba7`, extractos cribados `e0ee3c10`. No hay pruebas de red o ejecución. Dictámenes del modelo, no defectos verificados. Conservar separadores originales; no parsear sin revisar.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
041;Estructura de API;PARCIAL;P2;server/src/router.ts:1-15;Se define enrutado por método y segmentos con manejador y tratamiento 404 y 405 pero no se muestra inventario completo ni agrupación por dominio;Documentar inventario de rutas y convención de agrupación; M; Media; Ninguno
042;Cobertura de validación recibida;NO VERIFICABLE;P1;sin evidencia;No se adjuntan validadores ni contratos de entrada para las rutas;Falta código de validación por endpoint y esquemas de entrada; M; Baja; Ninguno
043;Consistencia de códigos y respuestas;PARCIAL;P2;server/src/lib/http.ts:19-29 y server/src/lib/http.ts:31-46;Se comparten respuestas JSON con código de estado y errores con campo error y mensaje opcional pero no se ve el uso en todas las rutas;Revisar que todas las rutas usen los helpers compartidos y documentar catálogo de códigos; S; Media; Ninguno
044;Solicitudes innecesarias;NO VERIFICABLE;P3;sin evidencia;No se incluyen invocaciones del cliente ni trazas de red;Falta código cliente y registro de llamadas por pantalla; M; Baja; Ninguno
045;Estrategia de caché;PARCIAL;P2;server/src/lib/http.ts:19-29;Cache-Control no-store por defecto con posibilidad de encabezados específicos pero sin política por tipo de dato ni evidencia de uso;Definir política de caché por recurso público o privado y aplicarla; S; Media; Ninguno
FIN D2-041-045.
```


## 046-050


[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura 2026-12-08T12:25:56.532Z; candidata-18 `65185ba7`, extractos cribados `e0ee3c10`. El análisis de concurrencia toma comentarios de diseño y no constituye una prueba ejecutada. No afirma latencia o recuperación verificadas. Separadores originales sin normalizar.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
046;Tiempos de respuesta;NO VERIFICABLE;P3;sin evidencia;No hay percentiles de latencia ni métricas de respuesta en los extractos;Falta medición de latencia por endpoint y objetivos de nivel de servicio; M; Baja; Ninguno
047;Controles ordinarios de concurrencia;PARCIAL;P2;server/src/lib/idempotency.ts:2-7 y server/src/lib/idempotency.ts:12-17 y server/src/lib/idempotency.ts:21-25;Se documenta diseño transaccional persistente con transiciones condicionadas y reconciliación de operaciones pendientes pero no se muestra implementación ni prueba integral;Revisar implementación de idempotencia y añadir pruebas de concurrencia; M; Media; Ninguno
048;Recuperación de servicios externos tras fallos;PARCIAL;P2;server/src/lib/idempotency.ts:12-17 y server/src/lib/idempotency.ts:21-25;Se distingue resultado durable intento abierto e incierto y se describe reconciliación de pendientes pero no se cubre reintento ni circuit breaker ni medición de fallos;Documentar política de reintentos y verificar recuperación ante fallo de proveedor; M; Media; Ninguno
049;Versionado de API;NO VERIFICABLE;P2;server/src/router.ts:1-15;Se define router compartido sin inventario ni convención de versionado;Falta documento de versionado y compatibilidad de endpoints; S; Baja; Ninguno
050;Simplificación del backend sin pérdida de función;NO VERIFICABLE;P3;sin evidencia;No hay medición de complejidad ni inventario de endpoints que permita evaluar simplificación;Falta inventario de rutas y métricas de complejidad; M; Baja; Ninguno
FIN D2-046-050.
```


## 091-095


[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:26:46.937Z; candidata-18 `65185ba7`, extractos `e0ee3c10`. No se midió capacidad, latencia, SLA ni gasto real. Respuesta original sin normalizar.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
091;Comportamiento con 100 usuarios simultáneos;NO VERIFICABLE;P3;server/src/lib/idempotency.ts:2-7;No hay datos de tráfico ni SLA ni mediciones de concurrencia; el flujo descrito no implica capacidad;Prueba de carga segura en entorno de prueba autorizado; M; Baja; Ninguno
092;Comportamiento con 1000 usuarios simultáneos;NO VERIFICABLE;P3;server/src/lib/idempotency.ts:2-7;No hay datos de tráfico ni SLA ni mediciones de concurrencia; el flujo descrito no implica capacidad;Prueba de carga segura en entorno de prueba autorizado; M; Baja; Ninguno
093;Comportamiento con 10000 usuarios simultáneos;NO VERIFICABLE;P3;server/src/lib/idempotency.ts:2-7;No hay datos de tráfico ni SLA ni mediciones de concurrencia; el flujo descrito no implica capacidad;Prueba de carga segura en entorno de prueba autorizado; M; Baja; Ninguno
094;Comportamiento con 100000 usuarios simultáneos;NO VERIFICABLE;P3;server/src/lib/idempotency.ts:2-7;No hay datos de tráfico ni SLA ni mediciones de concurrencia; el flujo descrito no implica capacidad;Prueba de carga segura en entorno de prueba autorizado; M; Baja; Ninguno
095;Comportamiento con un millón de usuarios registrados;NO VERIFICABLE;P3;server/src/lib/idempotency.ts:2-7;Usuarios registrados no equivale a concurrentes y no hay datos de tráfico ni SLA ni mediciones; el flujo descrito no implica capacidad;Prueba de carga segura en entorno de prueba autorizado con datos de registro representativos; M; Baja; Ninguno
FIN D2-091-095.
```


## 096-100


[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:26:48.916Z; candidata-18 `65185ba7`, extractos `e0ee3c10`. No se midió capacidad, latencia, SLA ni gasto real. Respuesta original sin normalizar.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
096;Cuellos de botella por medir;NO VERIFICABLE;P2;server/src/lib/idempotency.ts:2-7 y package.json:75-81;Se describe persistencia transaccional D1 y hay scripts de comprobación pero sin mediciones ni perfiles de uso;Falta instrumentación y perfilado por endpoint; M; Baja; Ninguno
097;Capacidad de escalado horizontal o vertical;NO VERIFICABLE;P2;server/src/lib/idempotency.ts:2-7;Solo se documenta diseño transaccional de un flujo; no se muestran límites de D1 ni configuración de escalado ni redundancia;Falta documentación de límites del proveedor y estrategia de escalado; M; Baja; Ninguno
098;Dependencias únicas a documentar;PARCIAL;P3;server/src/lib/idempotency.ts:21-25;El contexto declara SQLite local Worker con D1 y API de IA de Anthropic pero no hay inventario formal de dependencias únicas ni planes de sustitución;Documentar dependencias críticas y alternativas; S; Media; Ninguno
099;Crecimiento de costos;NO VERIFICABLE;P3;package.json:75-81;No hay tarifas ni volúmenes ni presupuestos efectivos en los extractos;Falta datos de consumo y precios de proveedores; M; Baja; Ninguno
100;Escalabilidad con viabilidad económica;NO VERIFICABLE;P3;sin evidencia;No hay mediciones ni modelo de costo que permita evaluar viabilidad económica;Falta estudio de capacidad y costos en entorno autorizado; L; Baja; Ninguno
FIN D2-096-100.
```


## 101–110

```text
101;IA necesaria;server/src/ai/analyze.ts:1 y server/src/ai/analyze.ts:112;PARCIAL;Se usa IA para analizar foto con esquema exigido pero no se documenta justificación de necesidad frente a alternativas deterministas;Posible uso innecesario de IA con coste y riesgo asociados;P3;M;Media;Documentar por qué el análisis de foto requiere IA y evaluar alternativas deterministas viables
102;Algoritmos deterministas;server/src/lib/assistant.ts:297 y server/src/lib/assistant.ts:320-334;PARCIAL;Las respuestas FAQ usan selección tipada y el servidor devuelve el texto registrado lo que sugiere camino determinista; no se cubre el resto del sistema;Uso mixto de IA y determinismo sin política explícita por caso;P2;S;Media;Definir qué casos deben resolverse con lógica determinista y documentar la frontera
103;Costo-calidad;server/src/ai/pricing.ts:2-6;NO VERIFICABLE;Se estima coste telemétrico y se devuelve NULL para modelos desconocidos pero no hay mediciones de calidad ni de coste real;Imposible evaluar equilibrio costo-calidad;P3;M;Baja;Instrumentar coste por análisis y medir calidad con conjunto de referencia autorizado
104;Mitigación de estimaciones inventadas;server/src/ai/prompt.ts:6 y server/src/ai/prompt.ts:22 y server/src/ai/pricing.ts:2-6;PARCIAL;Se pide confianza y se declara validación de rangos en sanitize y NULL para modelos desconocidos pero no se muestra el validador ni umbrales de rechazo;Riesgo de estimaciones sin verificación efectiva;P2;M;Media;Revisar sanitize y documentar umbrales y rechazo de estimaciones fuera de rango
105;Prompt y versión;server/src/ai/prompt.ts:6 y server/src/ai/prompt.ts:22;PARCIAL;Se observa contenido del prompt y referencia a validación pero no se muestra versionado del prompt ni trazabilidad de cambios;Dificultad para reproducir y auditar resultados de IA;P3;S;Media;Versionar prompts y registrar versión usada por análisis
FIN D2-101-105.

106;Privacidad y minimización en IA;server/src/ai/prompt.ts:6 y server/src/ai/prompt.ts:10;NO VERIFICABLE;Se observa que se separa el texto observado de las instrucciones y se pide confianza pero no se aporta evidencia de minimización ni retención operativa ni contratos de privacidad;Imposible confirmar que solo se envían datos necesarios;P1;M;Baja;Documentar datos enviados al proveedor y política de retención y minimización
107;Separación entre datos e instrucciones;server/src/ai/prompt.ts:10;PARCIAL;Se declara separación del texto observado respecto a las instrucciones como salvaguarda abstracta;Reduce riesgo de mezcla de datos y directrices pero sin prueba de eficacia;P2;S;Media;Mantener la separación y documentar el formato de delimitación en el prompt
108;Telemetría de tokens y costo por usuario;server/src/ai/pricing.ts:2-6;PARCIAL;Se estima costo para telemetría pero no se muestra el registro por usuario ni métricas activas;Sin datos no hay control de gasto por usuario;P2;M;Baja;Registrar tokens y costo estimado por análisis y usuario en el entorno real
109;Evaluación de calidad y supervisión;server/src/ai/prompt.ts:6 y server/src/ai/prompt.ts:22 y server/src/lib/assistant.ts:297 y server/src/lib/assistant.ts:320-334;NO VERIFICABLE;Se pide confianza y se valida esquema JSON y se usa FAQ determinista pero no hay conjunto de referencia ni evaluación de calidad ni supervisión humana;No se puede medir calidad ni detectar degradación;P2;M;Baja;Definir conjunto de evaluación y muestreo de revisión humana
110;Funciones adicionales de valor verificable;sin evidencia;NO VERIFICABLE;No se aportan estudios de usuarios ni métricas de valor de funciones adicionales;Imposible justificar funciones nuevas con valor verificable;P3;M;Baja;Falta estudio de uso y métricas de valor antes de priorizar funciones
FIN D2-106-110.
```
