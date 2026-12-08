# DeepSeek · D1 · 031–035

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
