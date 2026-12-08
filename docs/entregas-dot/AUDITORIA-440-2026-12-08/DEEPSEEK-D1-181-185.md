# DeepSeek · D1 · 181-185

[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:22:29.380Z. Candidata-18 `65185ba7`, extractos filtrados `e0ee3c10`. Solo lectura de fragmentos y sin despliegue. Los P1 son etiquetas del modelo, no confirmación de fallos. Falta conciliar con documentación QA y L1, en especial L1-09, L1-10 y L1-11. Separadores internos hacen el texto no importable como CSV sin normalizar.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
181;Separación de entornos;PARCIAL;P1;eas.json:7-14 y eas.json:16-27 y eas.json:29-32 y eas.json:52-57;Se distinguen perfiles development preview qa y production con environment declarado; no se prueba aislamiento efectivo de destinos ni credenciales;Verificar aislamiento de secretos y destinos por perfil; M; Media; Ninguno
182;Integración y entrega continua;PARCIAL;P2;package.json:75-81;Existen scripts test typecheck lint doctor y verificación QA y tienda; no se adjunta configuración de CI ni historial de ejecución;Falta definición de pipeline y registro de ejecuciones; M; Media; Ninguno
183;Reversión de actualizaciones defectuosas;NO VERIFICABLE;P1;eas.json:52-57;Solo se observa perfil production con autoIncrement; no hay procedimiento ni historial de rollback;Falta documentación de rollback y pruebas de reversión; M; Baja; Ninguno
184;Monitoreo de disponibilidad;NO VERIFICABLE;P2;package.json:75-81;No hay evidencia de monitoreo de disponibilidad ni alertas configuradas;Falta configuración de monitorización y alertas; M; Baja; Ninguno
185;Monitoreo de errores y cierres;NO VERIFICABLE;P2;package.json:75-81;No se adjunta SDK de crash ni configuración de reporte de errores;Falta integración de crash reporting y verificación de alertas; M; Baja; Ninguno
FIN D1-181-185.
```
