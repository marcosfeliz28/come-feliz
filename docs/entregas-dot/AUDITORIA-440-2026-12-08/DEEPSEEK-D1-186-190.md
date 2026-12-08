# DeepSeek · D1 · 186-190

[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:22:31.114Z. Candidata-18 `65185ba7`, extractos filtrados `e0ee3c10`. Solo lectura de fragmentos y sin despliegue. Los P1 son etiquetas del modelo, no confirmación de fallos. Falta conciliar con documentación QA y L1, en especial L1-09, L1-10 y L1-11. Separadores internos hacen el texto no importable como CSV sin normalizar.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
186;Plan de recuperación ante desastres;NO VERIFICABLE;P1;src/lib/backup.ts:146-153;Solo se observa snapshot SQLite transaccional local; no hay evidencia de recuperación del Worker D1 ni plan de DR ni RTO RPO;Falta plan de DR documentado y pruebas de restauración del backend; L; Baja; Ninguno
187;Protección de configuración de producción;PARCIAL;P1;eas.json:52-57;Se declara perfil production y environment pero no se muestra gestión de secretos ni control de acceso ni firma;Verificar política de secretos y permisos del perfil production; M; Baja; Ninguno
188;Requisitos técnicos de tiendas;NO VERIFICABLE;P1;package.json:75-81;Existen scripts verify:qa-config y verify:store pero no se adjuntan informes ni compilaciones firmadas;Falta resultados de verificación y revisión de tienda; M; Baja; Ninguno
189;Dependencia de proveedor tecnológico;PARCIAL;P2;package.json:75-81;El contexto menciona RevenueCat AdMob Anthropic y Worker D1 como dependencias externas; no hay medida de acoplamiento ni plan de sustitución;Documentar dependencias críticas y estrategia de portabilidad; M; Media; Ninguno
190;Costo estimado de operación;NO VERIFICABLE;P3;package.json:75-81;No hay tarifas ni volúmenes ni mediciones de carga en los extractos; no se puede estimar costo;Falta datos de uso y precios de proveedores; L; Baja; Ninguno
FIN D1-186-190.
```
