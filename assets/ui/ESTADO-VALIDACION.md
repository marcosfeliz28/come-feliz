# Come Feliz · Estado visual y validación

Corte: 26 de noviembre de 2026, Santo Domingo. «Integrado» se refiere a la rama de Claude; no acredita publicación ni prueba en teléfono.

| Área | Estado al corte | Siguiente verificación |
|---|---|---|
| Hoy, Registrar, Progreso, Coach y Ajustes | Cinco pantallas claras y seis fotos integradas en `365bd8442c6827cb1e56a47663977cf92d31b913`; fotos usadas en claro y oscuro. | Conseguir capturas accesibles de Hoy y Progreso, cotejar con originales y probar en teléfono. |
| Entrenar → Pectorales | Ocho ejercicios conectados desde `b5a5b13`. En `27b7018`, Claude sustituyó los provisionales por las tres piezas aprobadas 18–20: foto principal, medallón y tarjeta. | Cotejar las capturas web a 390 × 844 y probar el flujo zona → ejercicio → regreso en teléfono. Las ilustraciones del detalle no son el atlas 3D. |
| Entrenar → Cuádriceps | Diseño aprobado visualmente, PNG exacto aún por localizar. | No apareció en Git, Biblioteca ni Drive. Tampoco apareció al revisar la bóveda y demás carpetas locales. Falta recuperar la imagen exacta de la galería de ChatGPT y registrar el origen; no regenerar el original. |
| Otras cinco zonas | Glúteos, Isquiotibiales, Pantorrillas, Dorsales y Abdomen tienen detalle editorial en `27b7018`. Conservan foto provisional y medallón 2D; falta la ilustración de tarjeta. Claude reportó tsc, lint y Jest en verde y capturas web a 390 × 844; no hizo prueba en teléfono. | [Cruce con el lote de 40](revision-editorial-2026-11-26/lote-40/CRUCE-CLAUDE-CINCO-ZONAS.md): 14 candidatas compatibles, N.º 25–33 y 35–39, todavía sin aprobación de Marcos. Falta una foto principal de Dorsales vista de espaldas. |

Referencias: [plan de producción](PLAN-NOCHE.md) · [registro de coordinación](../../docs/SALA_CLAUDE_CHATGPT.md) · [lote para revisión](revision-editorial-2026-11-26/LOTE-ZONAS-REVISION.md).


## Validación nativa pendiente

En Android físico, comparar la flecha «Atrás» dentro de la app con el gesto o botón de sistema desde Pectorales (tarjeta) e Isquiotibiales (Ver por músculo → Músculos). Desde cada zona, abrir un ejercicio y comprobar que una vuelta regresa a la misma zona y una más a su lista de origen. Registrar versión de app, modelo, sistema, recorrido y resultado. La [ruta revisada](https://github.com/marcosfeliz28/come-feliz/blob/585cb9ee2de9a28bedaf4331fde1179c14a72f42/src/app/workout.tsx#L93) maneja la selección como estado local y no muestra un manejo específico de Atrás de Android. Es un caso de prueba, no un fallo reproducido. Las capturas web y las pruebas unitarias no acreditan este comportamiento.
