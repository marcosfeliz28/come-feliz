# Sistema integrado · Prueba física y segunda entrega

18-dic-2026 · Hora local de República Dominicana. La APK corresponde exclusivamente a [3d54fa98](https://github.com/marcosfeliz28/come-feliz/commit/3d54fa98ceb1161a894cb470a3b9ebc969ac8d81). Los tres commits posteriores se revisan por separado.

## APK de QA

PASA Gradle local sin conexión, `assembleRelease` del proyecto nativo QA para armeabi-v7a y arm64-v8a. Se reutilizó el proyecto de C55 tras comprobar que no cambiaron package.json, lock, módulos nativos, plugins ni app.config.ts. Se regeneró el bundle de JS desde la base integrada, con perfil qa y EXPO_PUBLIC_PLANS_PREVIEW=1. API vacía, chat y tienda apagados. Sin cambios en la rama de Claude.

- Paquete `com.marcosfeliz.comefeliz.qa`. SHA-256 del APK `a18775547d4a9d2c6e2b7b5fc708af505a1e92b30b91d7bac50e625f883d0dff`.
- SHA-256 de assets/index.android.bundle `0a79d9d4527d3b022e416d925bd8cdae9e47f59da1d568c23ce1334b20be8c30`.
- OUKITEL C57 S · Android 14 · 576 × 1280 · escala del sistema 1,0. Se comprobó el paquete con aapt y se comparó el SHA-256 del APK instalado en el teléfono tras actualizar la instalación QA sin borrar sus datos.

## Recorrido en OUKITEL

1. **Fase 1 · PASA parcial.** Abrir privacidad, localizar la regla de hoy y 364 días anteriores. En Ajustes → Gestionar mis datos → Borrar mi historial, comprobar la advertencia de 10 segundos y cancelar. El conjunto de etiquetas y posiciones de los controles volvió a tener la misma huella que antes del diálogo. NO PROBADO el borrado efectivo, Deshacer tras confirmar, caducidad real de fechas y bloqueo de un plan personalizado en el teléfono. Las pruebas automatizadas usan bases desechables y una entrega simulada. Se abrió Metas diarias sin plan personalizado, con campos y Guardar habilitados. No se guardaron cambios ni se eliminó el diario del equipo.
2. **Fase 2 · PASA parcial.** Abrir mapa con espalda y lumbar preseleccionadas, elegir Catálogo ampliado → Zona lumbar → Ver ejercicios. Se muestran 13 ejercicios. Superman aparece Directo, Buenos días con barra y Buenos días en Smith aparecen Indirecto. Confirmados por árbol y [captura](qa-integrado-18/mapa.png). El título queda parcialmente bajo la barra de estado al saltar al resultado. Revisar el margen superior en `src/app/workout-map.tsx`. La miniatura de Superman es un póster, no evidencia de dos poses. También se comprobó la lista del editor Nueva rutina y el rótulo directo de abductores, sin guardar una rutina. NO PROBADO el resto de las zonas físicas.
3. **Fase 3 · PASA el recorrido de ejemplo.** Plan completo, 4 semanas → Comprobar los requisitos → respuestas ficticias y consentimiento de prueba → Probar un ejemplo de 21 días → Tu plan empieza → 3 días, gimnasio, mantener. Día 1 con metas, semana 3 y día 21 con desayuno, protocolo y descanso. Día 15 → Rutina → técnica de Sentadilla goblet, roles e inicio/fin → Atrás al mismo día → Protocolo → ficha Electrolitos → Atrás al día 15 → Salir del ejemplo. Volvió el botón para iniciar el ejemplo. No se hizo una compra.

[Traza de OUKITEL](qa-integrado-18/oukitel.jsonl) con hora, búsqueda, número de elementos y huellas de los controles consultados. No se conservan los árboles completos. SHA-256 del JSONL `1eaf7b87a0e1b1df66bb996f74f04ed7b1c7369b684f29a1f16e09f7c1159e9e`. SHA-256 de mapa.png `9f39ef72f83aa99b9052677865e580ac9ebf07b27d1a45579e1152aba0690ea5`.

## Otros equipos · Segundo corte del 18 de diciembre

Tras recuperar la conexión USB se verificó el SHA-256 del APK instalado en los dos teléfonos. Se probaron en paralelo con datos ficticios. Las trazas empiezan en la comprobación del APK previa a la instalación válida y excluyen intentos de conexión anteriores. Las horas son locales. Los enlaces internos de QA abrieron las pantallas iniciales de cada caso. Se usaron controles de la interfaz para el resto del recorrido.

- [ZTE Z2473 · Android 15 · 720 × 1600 · escala 1,0](qa-integrado-18/zte.jsonl) · 01:01:56–01:08:43 · SHA-256 del JSONL `050c49c03eb5ba50551d061e4a457255bd003a80dc4fd4e71fdeaabdabd59d70`.
- [Moto G Power 5G 2023 · Android 14 · 1080 × 2400 · escala 1,15](qa-integrado-18/motorola.jsonl) · 01:01:12–01:07:50 · SHA-256 del JSONL `9367921504e2c3e020189de77ea17e17be6522ca5e66e400b52d22af80cd17cf`.

| Comprobación física | ZTE | Motorola |
|---|---|---|
| F1 · Aviso de hoy y 364 días anteriores, confirmación con aviso de 10 segundos, cancelar y recuperar la misma huella de controles. Abrir Metas diarias sin guardar | PASA | PASA |
| F2 · Catálogo ampliado lumbar con roles directo e indirecto. Nueva rutina muestra abductores como directos | PASA | PASA |
| F3 · Cuestionario, ejemplo de 21 días, metas de los días 1 y 21, desayuno, protocolo y descanso del día 21 | PASA | PASA |
| F3 · Día 15, técnica de Sentadilla goblet con cuádriceps como directos, ficha de Electrolitos, volver al mismo día desde cada ficha y salir del ejemplo | PASA con reintento | PASA |

ZTE · El primer toque automatizado en «Ver técnica» no abrió la ficha. La huella de la lista siguió igual y faltaba el rol de cuádriceps. Tras desplazar la lista y volver a tocar el botón se abrió la ficha. No se pudo atribuir la causa a la app o a la posición del toque. El primer toque de Electrolitos también dejó la misma huella y Atrás devolvió a la elección de meta. Al reabrir el día 15 con el botón visible, la huella cambió de 860f6df9 a a5bab18a y Atrás volvió al día 15. En ambos casos FALLA el primer intento automatizado. Para aislarlo, repetir manualmente con cada botón junto al borde inferior y luego centrado, anotando coordenadas y si cambia de pantalla. En Motorola las dos fichas abrieron al primer intento.

NO PROBADO en estos dos equipos el borrado real, Deshacer, el vencimiento por fecha, el bloqueo en un plan personalizado activo, las otras zonas y la revisión visual completa. Las huellas verifican controles, no el aspecto gráfico. El recorrido se limita al ejemplo local en 3d54fa98.

## Entrega para revisión

Cada commit tiene como padre único `3d54fa98ceb1161a894cb470a3b9ebc969ac8d81`. No se tocaron pruebas anteriores, dependencias, servidor, producción ni créditos.

| Rama | Cambio y prueba focal |
|---|---|
| [chatgpt/visual-fase2b · 839270e8](https://github.com/marcosfeliz28/come-feliz/blob/839270e8947a8896b092934bbe79adaf84d035e2/docs/revisiones-dot/SISTEMA-FASE2B.md) | 75 relaciones sobre 67 fichas y 36 propuestas adicionales. 18 para cuello, 12 para tibial y 6 para aductores. 21 zonas con mínimo proyectado de 20 si se aprueban todas. 7 casos nuevos. |
| [chatgpt/visual-fase4 · 8aea4b4b](https://github.com/marcosfeliz28/come-feliz/blob/8aea4b4b4b34304fa30d01cb2503f4afe00d74a2/docs/revisiones-dot/SISTEMA-FASE4.md) | Descarga de la dieta como PNG desde el ejemplo, día seleccionado, nombre opcional, fecha y texto accesible. 23/23 pruebas focales. |
| [chatgpt/visual-fase5 · 9ca40656](https://github.com/marcosfeliz28/come-feliz/blob/9ca4065653c23df6892f447ca3d987220addc405/docs/revisiones-dot/SISTEMA-FASE5.md) | Hoy → Tus macros de hoy. Meta diaria, recientes, biblioteca, entrenamiento y descanso, tendencia semanal y orientación respetando bloqueo y cifras ocultas. 58/58 pruebas focales. |

NO PROBADO en dispositivos el contenido posterior a la base integrada. Los ejercicios nuevos están disponibles como fichas de revisión en el mapa. No se activaron en rutinas o registros ni se aprobaron fotografías.

## Controles en conjunto

Ubuntu local con Node 22, sin CI remoto. PASA TypeScript sin emisión. PASA servidor 1162/1162 en 76 archivos. PASA `verify:store` sobre una exportación local de Android con 1722 archivos y 75 marcadores. No se publicó el paquete ni se verificaron AAB o IPA firmados.

Jest con CI=true y dos trabajadores. El primer pase bajo carga agotó los 5 segundos de un caso de Entrenar en sw15Integration, 4885 aprobadas y 13 omitidas. La repetición focal de siete suites pasó 81/81. En el segundo pase completo con el mismo límite pasaron 4886, 13 omitidas y 0 fallos en 458 suites ejecutadas. El registro también mostró actividad tardía tras cerrar progressPhotoViewer y PlanRunCard. En la comprobación aislada con --detectOpenHandles, 24/24 aserciones pasaron pero el proceso falló con código 1 por esas operaciones tardías tanto en el conjunto Linux como en la base 3d54fa98 sin cambios en Windows. FALLA el cierre de esas dos suites en esa modalidad. No se editaron las pruebas. No sumar las repeticiones a los totales.
