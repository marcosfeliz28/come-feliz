# Auditoría 440 · DeepSeek D1 · 40 de 40 IDs de D1

[Conversación de origen](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Candidata-18 `65185ba7`, paquetes de extractos cribados `e0ee3c10`. Consolidación UTC 2026-12-08T12:22:55.401Z.

Tras el fallo de los siete grupos completos, otro chat existente donde DeepSeek ya contestó permitió enviar extractos revisados en ocho tramos de cinco. No se envió nuevamente ningún grupo completo. **40 IDs distintos recibidos, 23 NO VERIFICABLE y 17 PARCIAL.** Son resultados sobre los extractos dados, no auditoría integral del código, ejecución de pruebas ni defectos confirmados. 180 criterios de DeepSeek fuera de D1 no están cubiertos por este archivo.

Las respuestas se vuelcan íntegramente tal como quedaron visibles. Los separadores internos y valores de la primera tanda no coinciden siempre con el formato pedido. Las propuestas que el modelo no marcó como repetidas siguen sujetas a contraste, en particular los temas L1-09 a L1-12. No tratar el texto como un CSV importable sin revisión.

## PILOTO-001-005

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/2881fc8d8b4400e65597bdeb280ed3d726294b00/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-PILOTO-001-005.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
001;Arquitectura general;NO VERIFICABLE;Media;src/app/_layout.tsx:13-32;El extracto solo muestra imports del layout raíz; no hay evidencia de la arquitectura global ni del backend Worker/D1 ni de la Central Electron;Falta evidencia de estructura global, configuración de backend y Central; Alto; Baja; Ninguno
002;Separación de responsabilidades;PARCIAL;Media;src/app/_layout.tsx:13-32;El layout concentra imports de startup, storage, features, audio, PDF, ficheros, drafts, push, navegación, store y componentes; sugiere posible mezcla de responsabilidades en el punto de entrada;Revisar si el layout delega inicialización y side-effects a módulos dedicados; Medio; Media; Ninguno
003;Acoplamiento excesivo;PARCIAL;Media;src/app/_layout.tsx:13-32;Muchos imports desde distintos dominios en un solo archivo; no se puede medir acoplamiento real sin ver dependencias internas;Analizar grafo de dependencias y ciclos; Medio; Baja; Ninguno
004;Estructura de carpetas;NO VERIFICABLE;Media;tsconfig.json:6-7;Se observan rutas src/app, lib, store, components, config y exclusiones server/coach-app; no hay árbol completo;Falta árbol de directorios completo; Bajo; Baja; Ninguno
005;Principios SOLID;NO VERIFICABLE;Media;src/app/_layout.tsx:13-32;Sin ver implementaciones de módulos no se puede evaluar SRP/OCP/LSP/ISP/DIP;Falta código de lib/store/components y contratos; Alto; Baja; Ninguno
FIN D1-001-005.
```

## 006-010

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/2af516887e1a2950a49c9efba918c2c96ff6a8cc/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-006-010.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
006;Dependencias circulares;NO VERIFICABLE;P2;eslint.config.js:5-9 y src/app/_layout.tsx:13-32;No hay configuración de detección de ciclos ni grafo de dependencias en los extractos; no se puede afirmar ni negar su existencia;Añadir regla import/no-cycle o madge al pipeline de lint; S; Baja; Ninguno
007;Extensibilidad arquitectónica;NO VERIFICABLE;P2;src/app/_layout.tsx:13-32 y tsconfig.json:2-7;Se observan módulos separados por dominio y FEATURES config pero sin contratos ni puntos de extensión documentados; no se puede verificar que nuevas funcionalidades no rompan las existentes;Documentar límites de módulos y añadir pruebas de regresión por dominio; M; Baja; Ninguno
008;Complejidad de componentes;NO VERIFICABLE;P2;src/app/_layout.tsx:13-32;Solo hay imports del layout raíz; la cantidad de imports sugiere concentración de inicialización pero no se dispone del cuerpo del componente ni de su complejidad ciclomática;Medir complejidad con eslint complexity o sonarjs y revisar el cuerpo del layout; M; Baja; Ninguno
009;Deuda técnica arquitectónica;PARCIAL;P2;tsconfig.json:6-7 y eslint.config.js:8;Exclusión de server y coach-app del typecheck y del lint del proyecto móvil; puede generar divergencia de estándares y deuda entre subproyectos;Definir configuración de lint y typecheck propia por subproyecto o extender la raíz; M; Media; Ninguno
010;Arquitectura alternativa;NO VERIFICABLE;P3;package.json:75-78 y eslint.config.js:5-9;Solo se dispone de scripts de test typecheck lint y doctor sin resultados ni métricas; no hay comparativas que permitan beneficios verificables de una alternativa;Falta informe de métricas actuales y de acoplamiento antes de comparar alternativas; L; Baja; Ninguno
FIN D1-006-010.
```

## 031-035

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/38155c587059f064e9b2a5f9ef6f91904f9ebe7d/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-031-035.md).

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

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/9ee51d6c397a57313a8dfa96d831ecb9371bfe48/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-036-040.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
036;Riesgos de pérdida o corrupción;PARCIAL;P1;src/db/migrate.ts:2-6 y src/lib/backup.ts:146-153;Se observa transacción por migración con reversión de la migración fallida y snapshot consistente en backup; no se cubre corrupción por fallo tras migración aplicada ni restauración;Añadir verificación de integridad periódica y pruebas de restauración; M; Media; Ninguno
037;Migraciones seguras y reversibles;PARCIAL;P1;src/db/migrate.ts:2-6;El comentario indica transacción y user_version con reintento al siguiente inicio; no hay evidencia de migraciones down ni de reversión tras aplicación exitosa;Documentar estrategia de rollback y probar migraciones fallidas; M; Media; Ninguno
038;Política de copias;NO VERIFICABLE;P2;src/lib/backup.ts:146-153;Solo se ve creación de backup como snapshot; no hay evidencia de frecuencia retención destino ni restauración;Falta código de programación retención y restore; M; Baja; Ninguno
039;Comportamiento ante crecimiento;NO VERIFICABLE;P2;src/db/schema.ts:26-27 y src/db/schema.ts:42;Hay índices declarados pero sin mediciones ni volúmenes no se puede evaluar degradación por crecimiento;Falta pruebas de carga y EXPLAIN QUERY PLAN con volúmenes representativos; L; Baja; Ninguno
040;Costo de almacenamiento y consultas;NO VERIFICABLE;P3;package.json:75-78;No hay métricas de tamaño ni costos ni resultados de consultas; no se puede estimar costo ni equiparar SQLite con D1;Falta mediciones de tamaño y planes de consulta en el entorno real; L; Baja; Ninguno
FIN D1-036-040.
```

## 161-165

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/059c033cdc1fdc6a0b47d98797a476a717757093/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-161-165.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
161;Coherencia de política de privacidad;NO VERIFICABLE;P1;src/lib/aiConsent.ts:3-8;Solo hay comentarios de intención sobre consentimiento; no se adjunta el texto publicado de la política ni el comportamiento real completo;Falta texto de política de privacidad y trazabilidad entre declaraciones y flujos; M; Baja; Ninguno
162;Claridad de consentimientos;PARCIAL;P1;src/lib/aiConsent.ts:3-8 y src/lib/aiConsent.ts:12-15 y src/lib/aiConsent.ts:21-24;Se observa consentimiento explícito versionado ligado al proveedor con revalidación antes del envío; no se muestra el texto de los formularios ni su claridad;Revisar textos de consentimiento y su accesibilidad; S; Media; Ninguno
163;Minimización de datos;NO VERIFICABLE;P2;src/lib/deviceDataPolicy.ts:3-12;Solo se documenta exportación local CSV con confirmación y exclusión web; no hay inventario de datos recogidos;Falta inventario de datos y finalidad por campo; M; Baja; Ninguno
164;Derecho de eliminación;PARCIAL;P1;src/lib/deleteAllData.ts:19-24;Se observa borrado local de base ajustes archivos y almacén seguro; no se afirma ni se muestra borrado remoto ni de cuenta;Documentar y verificar flujo de eliminación remota y de cuenta; M; Media; Ninguno
165;Portabilidad de datos;PARCIAL;P2;src/lib/deviceDataPolicy.ts:3-12;Se observa exportación local a CSV con confirmación explícita y exclusión web; no se muestra cobertura completa de datos ni formato de exportación integral;Documentar alcance de exportación y probar cobertura de datos; S; Media; Ninguno
FIN D1-161-165.
```

## 166-170

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/98eb47c9b5d06b358209a54f9ca880fc91908c26/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-166-170.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
166;Protección de menores;NO VERIFICABLE;P1;app.config.ts:64 y app.config.ts:74;Hay privacyManifests y NSPrivacyTracking true pero no se muestra tratamiento de edad ni consentimiento parental;Falta flujo de verificación de edad y política de menores; M; Baja; Ninguno
167;Normativas de mercados objetivo;NO VERIFICABLE;P2;app.config.ts:225 y package.json:81;Se observan ATT y script verify:store pero sin textos de mercado ni matrices normativas;Falta matriz de mercados objetivo y requisitos por región; L; Baja; Ninguno
168;Declaración de SDKs y rastreadores;PARCIAL;P1;app.config.ts:225 y app.config.ts:232 y package.json:38 y package.json:47;Se listan expo-tracking-transparency y react-native-google-mobile-ads con ATT y NSPrivacyTracking true; no se muestra privacyManifests completo ni inventario de rastreadores;Completar inventario de SDKs y revisar privacyManifests; M; Media; Ninguno
169;Coherencia con declaraciones de tienda;NO VERIFICABLE;P1;app.config.ts:64 y package.json:81;Existe privacyManifests y verify:store pero no se adjuntan declaraciones publicadas en tienda ni binario firmado;Falta capturas de fichas de tienda y binario para conciliar; M; Baja; Ninguno
170;Riesgos de publicidad contenido médico copyright o IA;PARCIAL;P2;app.config.ts:232 y app.config.ts:241 y src/lib/aiConsent.ts:12-15;Se observa SDK de anuncios con delayAppMeasurementInit y consentimiento de IA versionado; no hay evidencia de políticas publicadas ni propiedad de medios ni revisión de afirmaciones médicas;Documentar política publicitaria y revisar contenido generado por IA; M; Media; Ninguno
FIN D1-166-170.
```

## 181-185

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/ff21adbf7860769eca6ad3c67fbf85f79a2e92a9/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-181-185.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
181;Separación de entornos;PARCIAL;P1;eas.json:7-14 y eas.json:16-27 y eas.json:29-32 y eas.json:52-57;Se distinguen perfiles development preview qa y production con environment declarado; no se prueba aislamiento efectivo de destinos ni credenciales;Verificar aislamiento de secretos y destinos por perfil; M; Media; Ninguno
182;Integración y entrega continua;PARCIAL;P2;package.json:75-81;Existen scripts test typecheck lint doctor y verificación QA y tienda; no se adjunta configuración de CI ni historial de ejecución;Falta definición de pipeline y registro de ejecuciones; M; Media; Ninguno
183;Reversión de actualizaciones defectuosas;NO VERIFICABLE;P1;eas.json:52-57;Solo se observa perfil production con autoIncrement; no hay procedimiento ni historial de rollback;Falta documentación de rollback y pruebas de reversión; M; Baja; Ninguno
184;Monitoreo de disponibilidad;NO VERIFICABLE;P2;package.json:75-81;No hay evidencia de monitoreo de disponibilidad ni alertas configuradas;Falta configuración de monitorización y alertas; M; Baja; Ninguno
185;Monitoreo de errores y cierres;NO VERIFICABLE;P2;package.json:75-81;No se adjunta SDK de crash ni configuración de reporte de errores;Falta integración de crash reporting y verificación de alertas; M; Baja; Ninguno
FIN D1-181-185.
```

## 186-190

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/0940b0e218d26918eb8d6bae428861ecbeb45c4d/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-186-190.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
186;Plan de recuperación ante desastres;NO VERIFICABLE;P1;src/lib/backup.ts:146-153;Solo se observa snapshot SQLite transaccional local; no hay evidencia de recuperación del Worker D1 ni plan de DR ni RTO RPO;Falta plan de DR documentado y pruebas de restauración del backend; L; Baja; Ninguno
187;Protección de configuración de producción;PARCIAL;P1;eas.json:52-57;Se declara perfil production y environment pero no se muestra gestión de secretos ni control de acceso ni firma;Verificar política de secretos y permisos del perfil production; M; Baja; Ninguno
188;Requisitos técnicos de tiendas;NO VERIFICABLE;P1;package.json:75-81;Existen scripts verify:qa-config y verify:store pero no se adjuntan informes ni compilaciones firmadas;Falta resultados de verificación y revisión de tienda; M; Baja; Ninguno
189;Dependencia de proveedor tecnológico;PARCIAL;P2;package.json:75-81;El contexto menciona RevenueCat AdMob Anthropic y Worker D1 como dependencias externas; no hay medida de acoplamiento ni plan de sustitución;Documentar dependencias críticas y estrategia de portabilidad; M; Media; Ninguno
190;Costo estimado de operación;NO VERIFICABLE;P3;package.json:75-81;No hay tarifas ni volúmenes ni mediciones de carga en los extractos; no se puede estimar costo;Falta datos de uso y precios de proveedores; L; Baja; Ninguno
FIN D1-186-190.
```
