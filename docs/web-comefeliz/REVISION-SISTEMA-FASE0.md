# Revisión de Claude · Sistema integrado, Fase 0 de Dot (de155980)

17-dic-2026. Revisado leyendo `docs/revisiones-dot/SISTEMA-FASE0.md` (rama `chatgpt/visual`) contra el encargo `7e0e082a` y el código en `aa9ce2f3`. No se ejecutó nada, no se publicó ni se desplegó.

## Veredicto
**Fase 0 aceptada con 5 correcciones. Dot puede empezar la Fase 1** con el encargo corregido (abajo). Chat, planes y pagos siguen apagados; comprobado en `aa9ce2f3`: `PLANS_ENABLED:"false"` y `CHAT_ENABLED:"false"` (`server/wrangler.jsonc`), `plansStore:false` (`src/config.ts:202`), `chat` solo con variable de entorno.

## Lo que comprobé
- Aritmética: 74 asignaciones (33 frente + 41 espalda) = lo del informe; 525 − 74 = 451; 167 − 73 = 94 sin mapa; 160 + 6 + 1 (superman solo miniatura) = 167. Cuadra.
- Rutas citadas (`bodyMap21.ts`, `sw15Atlas.ts`, `config.ts`, `wrangler.jsonc`, `env.ts`) existen y dicen lo que el informe afirma.
- Buen criterio de Dot: no contar un póster como pose inicial, no deducir indirectos por nombre, no pedir 451 fotos.

## Correcciones necesarias
1. **La meta cambió: 20, no 25.** Marcos (17-dic): «por lo menos 20 por parte». Con 20 faltan **346**, no 451 (cuello, tibial, lumbar y aductores 20 cada uno; frontal 18; trapecio 18; el resto 14–16). Recalcular tabla y titular.
2. **No hay bloqueo de macros por el coach.** Marcos dijo «no». El encargo (Fase 1 y Fase 5) aún lo pide: quitar `macros_locked`, el aviso «Tu coach bloqueó tus macros» y la prueba de que no se salta. No construir ningún bloqueo.
3. **Retención = últimos 365 días, regla fija** (no «12 meses»; resuelve la duda del año bisiesto). El teléfono borra lo anterior al abrir la app. **El diario no está en D1** (el informe lo confirma): no crear copia en servidor ni borrado programado sin decisión de Marcos; si no hay copia, «borrar mi historial» solo actúa en el teléfono. Los 14 respaldos diarios de D1 son otra política y el texto de privacidad debe separar ambas.
4. **Pruebas «FALLA» de Jest en Windows:** las dos son de Windows (CRLF en `dotPhotos.test.ts`; barra invertida en `androidFontWeights.test.ts:72`). Etiquetar «FALLA en Windows / NO PROBADO en Linux-CI» y repetir en un entorno Linux antes de dar la base por limpia. No editar pruebas existentes.
5. **Servidor, 2 pruebas pasan los 5 s** (account y plans, límites de frecuencia) y pasan con 30 s. No es un bloqueo de la Fase 1, pero las pruebas nuevas no deben añadir tiempos. Anotarlo como pendiente conocido, sin tocar el límite.

## Ajustes a la Fase 1 (no cambian el alcance)
- **No duplicar datos:** un «registro del día» como consulta o índice sobre `entries`, `workout_sets`, `water`, `weights`, `day_status` y metas, no una tabla nueva que copie nutrientes.
- **Metas (`goalHistory`):** al borrar lo viejo conservar el último cambio anterior al corte; si no, el día más antiguo pierde su meta.
- **Marcas de plan (`plan_marks`) que apuntan a entradas:** al borrar entradas viejas, tratar las referencias (no dejar marcas huérfanas ni romper «deshacer»).
- **Restaurar un respaldo con fechas de más de 365 días:** decidir y avisar (se recorta al abrir). No borrar sin mostrarlo.
- **No borrar** rutinas, planes, recetas ni ajustes: solo registros diarios.
- Pruebas con fechas simuladas: 364/365/366 días, año bisiesto, cambio de hora, medianoche, y «Sin registro» ≠ consumo cero.
- Series antiguas sin dueño: no atribuirlas al perfil activo (lo señala el informe).

## Para la Fase 5 (ya revisado)
Las 5 ideas de MyFitnessPal sirven en este orden: meta por fecha, «te faltan X g» (respetando ocultar cifras), consulta por fecha, resumen semanal, recientes/escáner. Cuidar: sin lenguaje que culpe ni premie pasarse o comer menos; la recomendación de ajuste se apoya en la fórmula de metas ya decidida (alta en proteína con su aviso, tope 3 g/kg) y es orientación de coach, nunca médica.

## Imágenes en preparación (5 candidatos y 2 retomas)
Sin integrar y sin acción mía. Recordatorio de reglas: nada de créditos de Higgsfield antes del 18-dic y solo con luz verde de Marcos; antes de pedir fotos, clasificar los 94 ejercicios sin mapa y definir directo/indirecto, porque parte del hueco se cubre sin fotos nuevas.
