# DeepSeek · D1 · 021-025

[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:24:04.797Z. Candidata-18 `65185ba7`, extractos filtrados `e0ee3c10`. Análisis defensivo de controles y evidencia faltante; no hay prueba de explotación ni defecto confirmado. Los P1 son etiquetas del modelo para la revisión, no hallazgos verificados.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
021;Cobertura defensiva de autenticación;NO VERIFICABLE;P1;sin evidencia;No se incluyen módulos de autenticación ni flujos de sesión en los extractos;Falta código de autenticación y flujos de inicio y cierre de sesión; M; Baja; Ninguno
022;Controles de permisos y roles;NO VERIFICABLE;P1;sin evidencia;No hay extractos de verificación de roles ni endpoints de escritura;Falta código de autorización y matriz de roles; M; Baja; Ninguno
023;Validación defensiva y consultas parametrizadas;NO VERIFICABLE;P1;sin evidencia;No se adjuntan endpoints ni repositorios de consultas ni validadores;Falta código de consultas y validación de entrada; M; Baja; Ninguno
024;Gestión defensiva de secretos;PARCIAL;P1;eas.json:52-57;Se define ambiente production pero no se muestra inventario ni política de secretos ni control de acceso;Documentar gestión de secretos y verificar permisos del perfil production; M; Baja; Ninguno
025;Protección y cifrado de datos;PARCIAL;P2;plugins/withQaIsolation.cjs:25-26 y src/lib/deleteAllData.ts:19-24;Se fija allowBackup false y usesCleartextTraffic false solo en QA y se menciona almacén seguro sin probar algoritmo ni configuración efectivos; no se infiere protección en producción;Verificar configuración de respaldo y tráfico en producción y cifrado efectivo; M; Baja; Ninguno
FIN D1-021-025.
```
