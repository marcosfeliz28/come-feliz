# Auditoría 440 · DeepSeek D1 · 40 de 40 criterios asignados

[Conversación de origen](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Candidata-18 `65185ba7`, paquetes de extractos cribados `e0ee3c10`. Consolidación corregida UTC 2026-12-08T12:24:27.127Z.

Cruce con el protocolo D1, bloques 1, 3, 17 y 19: **001–010, 021–030, 161–170 y 181–190**, 40 criterios únicos. **25 NO VERIFICABLE y 15 PARCIAL**. No hay defectos confirmados ni se ha ejecutado código. El modelo revisó extractos, no el repositorio completo. Los 031–040, recogidos temprano con etiqueta histórica D1, corresponden por protocolo al grupo D2 y no se cuentan en este consolidado. No repetir esas solicitudes.

Respuestas visibles íntegras. Separadores internos e inconsistencias del formato no normalizados; no importar como CSV. Prioridades provisionales del modelo, sin verificar contra decisiones y pruebas previas. No declarar ausencia de controles desde extractos incompletos.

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

## 021-025

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/d2fb24f7c4a8942bc36bd1a5315bf628a7686000/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-021-025.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
021;Cobertura defensiva de autenticación;NO VERIFICABLE;P1;sin evidencia;No se incluyen módulos de autenticación ni flujos de sesión en los extractos;Falta código de autenticación y flujos de inicio y cierre de sesión; M; Baja; Ninguno
022;Controles de permisos y roles;NO VERIFICABLE;P1;sin evidencia;No hay extractos de verificación de roles ni endpoints de escritura;Falta código de autorización y matriz de roles; M; Baja; Ninguno
023;Validación defensiva y consultas parametrizadas;NO VERIFICABLE;P1;sin evidencia;No se adjuntan endpoints ni repositorios de consultas ni validadores;Falta código de consultas y validación de entrada; M; Baja; Ninguno
024;Gestión defensiva de secretos;PARCIAL;P1;eas.json:52-57;Se define ambiente production pero no se muestra inventario ni política de secretos ni control de acceso;Documentar gestión de secretos y verificar permisos del perfil production; M; Baja; Ninguno
025;Protección y cifrado de datos;PARCIAL;P2;plugins/withQaIsolation.cjs:25-26 y src/lib/deleteAllData.ts:19-24;Se fija allowBackup false y usesCleartextTraffic false solo en QA y se menciona almacén seguro sin probar algoritmo ni configuración efectivos; no se infiere protección en producción;Verificar configuración de respaldo y tráfico en producción y cifrado efectivo; M; Baja; Ninguno
FIN D1-021-025.
```

## 026-030

[Archivo del tramo](https://github.com/marcosfeliz28/come-feliz/blob/5905d5634d0cbd68c65826c765da5e42d81cafe0/docs/entregas-dot/AUDITORIA-440-2026-12-08/DEEPSEEK-D1-026-030.md).

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
026;Controles de sesiones y tokens;NO VERIFICABLE;P1;sin evidencia;No se incluyen módulos de sesión ni de tokens ni su expiración o revocación;Falta código de gestión de sesión y política de expiración y revocación; M; Baja; Ninguno
027;Controles de solicitudes abusivas;NO VERIFICABLE;P1;sin evidencia;No hay evidencia de límites de tasa ni de validación de carga en las superficies;Falta configuración de rate limiting y validación en Worker y app; M; Baja; Ninguno
028;Dependencias y avisos conocidos;PARCIAL;P1;package.json:38 y package.json:47 y package.json:75-81;Se listan rangos de paquetes y scripts de test y lint sin lockfile resuelto ni SBOM ni resultados de escaneo;Añadir auditoría de dependencias con lockfile y SBOM al pipeline; S; Media; Ninguno
029;Aislamiento de datos por propietario;NO VERIFICABLE;P1;sin evidencia;No se muestran consultas ni middleware de autorización por propietario en las superficies;Falta código de consultas con filtro por propietario y verificación de autorización; M; Baja; Ninguno
030;Controles OWASP Web MASVS y API;NO VERIFICABLE;P2;plugins/withQaIsolation.cjs:25-26;Solo se observa desactivación de respaldo y cleartext en QA; sin mapa de controles ni evidencia de las tres superficies;Falta matriz de controles por superficie y evidencia asociada; L; Baja; Ninguno
FIN D1-026-030.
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
