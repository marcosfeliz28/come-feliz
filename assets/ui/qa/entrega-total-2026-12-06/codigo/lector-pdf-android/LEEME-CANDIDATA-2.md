# Lector PDF Android QA · entrega sobre candidata-2

**Pieza para revisión de Claude.** Un solo commit incremental. No se fusionó ni se publicó una app.

| Pieza | Identidad |
|---|---|
| Base de Claude | `defd3a51a9c2e25716035016a44cacb76a0411e4`; árbol `497f468fdc0ddf6b59626def215f85993d1102f9` |
| Bundle base | [candidata-2-defd3a51.bundle](https://github.com/marcosfeliz28/come-feliz/blob/9e9c3ae4e89a108486bc20c3895a99201efbfd82/assets/ui/qa/candidata-2/candidata-2-defd3a51.bundle), 2.139.156 bytes, SHA-256 `ee16238b712b0054b9e0dbf663cedbe5c15ac6bb9ca414179092f9d7d0764bfe` |
| Commit | `c68065f7d29f42d28261170e4082d76f16be81cc`; padre único `defd3a51a9c2e25716035016a44cacb76a0411e4` |
| Árbol | `9a4ae74d6a7121999adc69d3d9e3280ff5fa831a` |
| Artefacto | [lector-pdf-android-candidata-2.bundle](lector-pdf-android-candidata-2.bundle), 12318 bytes |
| SHA-256 | `515ef08166e1a4b5c020c43a64bca8c5620d839dd7a35b6223b2503f8dccc0c3` |
| Puente | `expo-intent-launcher ~57.0.1`; lock resuelto en `57.0.1` |
| Proveniencia | `cc45e2f8022f3ebfeef7054d8ca3dcc589cd6d81` y [preparación sobre 3eabb114](LEEME-BASE-PREPARATORIA.md) |

## Reproducir sin compilar

1. Importar la candidata según las [instrucciones de Claude](https://github.com/marcosfeliz28/come-feliz/blob/9e9c3ae4e89a108486bc20c3895a99201efbfd82/assets/ui/qa/candidata-2/LEEME.md). Verificar ambas huellas, y que la base es exactamente el commit y árbol de la tabla.
2. Ejecutar `git bundle verify ./lector-pdf-android-candidata-2.bundle` y `git fetch ./lector-pdf-android-candidata-2.bundle refs/heads/dot/pdf-android-candidata-2`. En un árbol aislado, verificar `git rev-parse FETCH_HEAD FETCH_HEAD^ FETCH_HEAD^{tree}` y contar un solo commit de cambio.
3. Sobre el commit entregado, `npm ci --ignore-scripts --no-audit --no-fund`, `npm test -- --runInBand libraryPdf diagnostics`, `npm run typecheck` y `npm run verify:qa-config`. El lint con `--max-warnings 0` se ejecutó sobre los archivos JS/TS modificados.

## Evidencia y límites

- **39 pruebas en 7 suites**, TypeScript sin emitir, ESLint focal y configuración QA en verde. Se conservaron los casos de diagnósticos de Claude y se sumaron los de visibilidad por identidad. Sin cambios de barra, Registrar, configuración Android o perfil de compilación. La dependencia no declara permisos. El único permiso temporal usado al abrir el visor es lectura de esa URI, no un permiso nuevo de la app.
- El único archivo abrible es el PDF ficticio local. La entrada es **Ajustes → Diagnóstico técnico**, sólo con el paquete Android nativo `com.marcosfeliz.comefeliz.qa`; la app normal y .dev no muestran el botón. No accede a red ni agrega rutas públicas.
- No se compiló, no se instaló nada en el ZTE y no se ejecutó un visor real, el manifiesto combinado de APK ni la suite completa. No contiene el recetario.
