# candidata-8 · versión final reunida (solo QA)

- Bundle: `candidata-8-4d0fe9c7.bundle`, 59117075 bytes, SHA-256 `7d8ec1c7fb4194491e5e8e7c12dab4d66cba9add3df8f91b177db92a26af566a`.
- Cabeza `4d0fe9c7464f8c58e2d9b2deeb13306d83c650a9`, árbol `e09b5ebe335fb7b1ca6d11c5d158912fd64bd909`.
- **`npm ci` obligatorio.** Compilar solo `APP_VARIANT=qa` (perfil `qa`, ahora con `QA_LOCAL_NOTIFICATIONS=1`), sin parches.
- **Contenido**, sobre la candidata-6 ya integrada en la rama:
  - las 28 fotos aprobadas y sus enlaces en el mapa;
  - Chat (6 arreglos), traducciones y retrato de Coach;
  - **pantalla compacta**: letra Normal al 90 %, menos espacio y dos columnas en pantallas anchas;
  - **medios etapa 1**: 53 pares de fotos y 9 videos de Higgsfield, 21 videos retenidos ocultos y las fotos visibles también en la rutina;
  - arranque sin pantalla blanca, «Volver» en la bienvenida y mensajes claros en el perfil;
  - recordatorios arreglados (iPhone, horas de silencio);
  - **seguridad**: borrador de salud en zona segura, limpieza de notas de voz, llave del coach fijada, solo https;
  - Central: protección de la llave y error al restaurar;
  - QA con notificaciones locales.
- Nube: tsc 0, **Jest 260/260 suites, 2421 pruebas aprobadas**, verify:qa-config OK. La configuración de la app normal es idéntica byte a byte.
