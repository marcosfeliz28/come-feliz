# DeepSeek · D2 · 041–045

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
