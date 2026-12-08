# DeepSeek · D1 · 036–040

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
