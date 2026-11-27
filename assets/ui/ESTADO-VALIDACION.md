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


## Corte V2 · 26 de noviembre de 2026

**Reporte de Claude, commit `410277d`:** conectó foto 21 en Dorsales, 23 en Progreso, 24 en Coach y navegación V2 en código. Exportó y registró 22 Oblicuos, todavía sin vista de Oblicuos. Reporta diez capturas web 390 × 844 @2 en una carpeta local `v2-shots/` que no quedó versionada; por tanto este Estudio aún no puede cotejar esas capturas. Claude reporta que conservó datos reales y no instaló las cifras de ejemplo de las maquetas.

**Comprobación independiente en Git:** cotejé los blobs de las doce piezas 21–32 en `aprobados/` entre `chatgpt/visual` y el commit de Claude: 12/12 idénticos. Abrí los cuatro WebP nuevos del commit (Dorsales, Progreso, Coach y Oblicuos): todos decodifican a 1024 × 683. Confirmé las referencias en `editorialPhotos.ts` y el uso de Dorsales, Progreso y Coach en sus componentes. La revisión visual interna de los tres WebP utilizados frente a los PNG aprobados no halló pérdida material al tamaño de presentación; Dorsales pesa 22 038 B, pero el detalle visible a 390 px se conserva. Esto verifica archivos y conexiones estáticas, no el render ejecutado en la app.

**Riesgo abierto:** `EdTabBar.tsx` usa `edType('tab')` de 16 px junto con `adjustsFontSizeToFit minimumFontScale={0.8}` y una sola línea. En una pantalla estrecha o con texto ampliado la etiqueta podría bajar hasta 12,8 px, por debajo del mínimo visual aprobado. No observé esa reducción en el render 390 ni la reproduje en teléfono. Claude debe conservar 16 px mínimos y comprobar la barra a 320/390 px y con texto ampliado.

**Pendiente de prueba:** capturas accesibles claro/oscuro de Progreso, Coach, Dorsales y barra; teléfono; texto ampliado; Atrás nativo de Android desde zona → ejercicio → zona. El grupo de seis piezas 25–27 y 28b–30 de Glúteos/Isquiotibiales y las anatomías 35/36 de Dorsales continúan candidatas, sin instalación.

## Corte actualizado del 27 nov 2026

El párrafo V2 anterior es histórico. Claude reportó después la conexión de esas cinco zonas, las cuatro de brazos, el ajuste de medallones y capturas web ES a 320/390; los informes y límites están en `revision-editorial-2026-11-26/QA-CLAUDE-ZONAS-27B.md`. Marcos aprobó visualmente las seis vistas nuevas de Oblicuos, Lumbares y Cuádriceps; sus originales y SHA están en `revision-editorial-2026-11-26/aprobados/APROBACION-OBLICUOS-LUMBARES-CUADRICEPS-27.md`. En la última rama de Claude cotejada (`9aec344`), esos tres detalles aún no estaban conectados. Quedan pendientes el antes/después del halo oscuro y subtítulo, web EN, teléfono, texto ampliado, lector y Atrás nativo. Los nuevos flujos de Pectorales y botones son candidatos y no forman parte de la aprobación de las tres zonas.
