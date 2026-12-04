# Come Feliz · preparación de pruebas ZTE

**Estado:** solo protocolo y datos ficticios. No se instaló ni se midió nada. No usar este documento como permiso de integración ni de acceso a historiales reales.

## Entorno y comparación
- ZTE Z2473, API 35, 360 dp. Dos builds release de QA: base `44c43d4e` y candidata técnica `0a229bb2`. Paquete de prueba diferente de la app normal y .dev, contenido incluido localmente, sin Metro, sin datos, cobros ni conexión a producción. Verificar manifiesto, commit/árbol, SHA y tamaño exacto de ambos artefactos antes de usarlos.
- Sembrar exactamente los mismos datos en ambos entornos aislados. Para rendimiento: cinco arranques fríos y cinco calientes con pantalla y ajustes iguales; reportar mediana y rango, no la mejor corrida. Especificar si el resultado corresponde a Guía, no extrapolar a Rutina activa. Probar claro/oscuro, texto normal/grande, TalkBack y regreso sin perder estado.

## Casos
| Caso | Preparación ficticia | Esperado |
| --- | --- | --- |
| Serie histórica | SQLite de prueba v10: una serie de sentadilla de 81.375 kg y 6 repeticiones sin propietario | La migración conserva peso, reps y fecha exactos; no aparece en los perfiles A ni B ni se puede editar; el aviso no delata conteo. El lote no recupera ni atribuye. |
| Guardar y perfiles | A escribe 52.375 kg y 8 reps; simular un fallo; luego repetir con cambio A→B→A durante la espera | Con el mismo perfil el error se ve y conserva los campos; al cambiar no se ve el borrador de A ni se escribe a nombre de B; un callback viejo no afecta la sesión nueva. |
| Chequeo | Dos registros de comida hoy, uno día −6, uno −7, uno mañana. Sin datos de producción. | Cuenta 2 días, no 3 ni 4; sin Chat no consulta peso ni diario. La racha conserva su historial. |
| Reloj de la Guía | Descanso con +15 s, Saltar, salida de foco y segundo plano antes de vencer; regreso también después de cero | El tiempo real sigue corriendo. Sin actualizaciones visibles en fondo, el reloj retoma la cuenta y el fin no se duplica. Confirmar una vibración, un anuncio en TalkBack y el control de Saltar. |
| Navegación sin regresión | Perfiles ficticios; fecha de diario fija, una comida de prueba y dos series propias | Guardar vuelve a Hoy con la misma fecha; Deshacer actúa en esa comida. Mapa y editar series accesibles en Sencillo; Agenda/Comparar solo en Avanzado. Barra «5 + Más» y «Registrar» intactos. |

No agregar los datos ficticios a la app normal, no acceder al historial personal para confirmar el defecto, no reinstalar nada de producción. Capturar solo pantallas limpias de QA y minimizar logs. Cerrar cada caso con PASS / FAIL / NO EJECUTADO y evidencia.
