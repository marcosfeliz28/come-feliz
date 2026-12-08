# DeepSeek · D2 · 091-095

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
