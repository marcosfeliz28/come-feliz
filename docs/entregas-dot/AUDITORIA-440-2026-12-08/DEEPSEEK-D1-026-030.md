# DeepSeek · D1 · 026-030

[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:24:06.578Z. Candidata-18 `65185ba7`, extractos filtrados `e0ee3c10`. Análisis defensivo de controles y evidencia faltante; no hay prueba de explotación ni defecto confirmado. Los P1 son etiquetas del modelo para la revisión, no hallazgos verificados.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
026;Controles de sesiones y tokens;NO VERIFICABLE;P1;sin evidencia;No se incluyen módulos de sesión ni de tokens ni su expiración o revocación;Falta código de gestión de sesión y política de expiración y revocación; M; Baja; Ninguno
027;Controles de solicitudes abusivas;NO VERIFICABLE;P1;sin evidencia;No hay evidencia de límites de tasa ni de validación de carga en las superficies;Falta configuración de rate limiting y validación en Worker y app; M; Baja; Ninguno
028;Dependencias y avisos conocidos;PARCIAL;P1;package.json:38 y package.json:47 y package.json:75-81;Se listan rangos de paquetes y scripts de test y lint sin lockfile resuelto ni SBOM ni resultados de escaneo;Añadir auditoría de dependencias con lockfile y SBOM al pipeline; S; Media; Ninguno
029;Aislamiento de datos por propietario;NO VERIFICABLE;P1;sin evidencia;No se muestran consultas ni middleware de autorización por propietario en las superficies;Falta código de consultas con filtro por propietario y verificación de autorización; M; Baja; Ninguno
030;Controles OWASP Web MASVS y API;NO VERIFICABLE;P2;plugins/withQaIsolation.cjs:25-26;Solo se observa desactivación de respaldo y cleartext en QA; sin mapa de controles ni evidencia de las tres superficies;Falta matriz de controles por superficie y evidencia asociada; L; Baja; Ninguno
FIN D1-026-030.
```
