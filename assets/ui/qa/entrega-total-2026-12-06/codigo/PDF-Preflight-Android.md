# Come Feliz #7 — preflight del puente PDF Android QA

Fecha: 2026-12-06

## Estado de la base requerida

- Commit requerido: `cc45e2f8022f3ebfeef7054d8ca3dcc589cd6d81`.
- Padre requerido: `05d094c5425ffa241f0faba12065244b8189a62c`.
- Parche alternativo autorizado: SHA-256 `94044BDACE30E2B3E23EA3F17D55EA5505AA06B11A377EB6C4FB35A75B9D8243`.
- Resultado de búsqueda: no está en el filesystem de la nube, la Biblioteca privada ni el repositorio GitHub conectado. La API pública y el conector GitHub no resolvieron ambos commits.
- Decisión: no se creó candidato sobre una base parecida y no se modificó el laboratorio existente.

## Dependencia oficial verificada

- Paquete: `expo-intent-launcher`.
- Requisito para Expo SDK 57: `~57.0.1`.
- Versión exacta del tarball: `57.0.1`.
- Repositorio declarado: `https://github.com/expo/expo.git`, directorio `packages/expo-intent-launcher`.
- Licencia: MIT.
- Peer dependency: `expo: *`; sin dependencias npm propias.
- Tarball oficial: `https://registry.npmjs.org/expo-intent-launcher/-/expo-intent-launcher-57.0.1.tgz`.
- Integridad publicada y recalculada por streaming:
  `sha512-BYiPEOUeW3AkW/uxEESbS2UBw9LasJ8Heb6A8kF9Ueh6pqrXQHMNJFHzfrOP8qZfv9G2e8CTzrtzpN5p0vH5fA==`.
- SHA-1 publicado: `8da5f5f1f9517e56333206d306e63e7ee070ccec`.
- Firma de registro presente con key id `SHA256:DhQ8wR5APBvFHLF/+Tc+AYvPOdTpcIDqOhxsBHRwC7U`.
- `android/src/main/AndroidManifest.xml` del tarball contiene un `<manifest>` vacío: la dependencia no declara permisos Android.
- `expo-module.config.json` declara solo Android y `expo.modules.intentlauncher.IntentLauncherModule` versión `57.0.1`.

Fuentes oficiales:

- https://docs.expo.dev/versions/v57.0.0/sdk/intent-launcher/
- https://raw.githubusercontent.com/expo/expo/sdk-57/packages/expo/bundledNativeModules.json
- https://registry.npmjs.org/expo-intent-launcher/57.0.1

## Contrato mínimo que debe aplicarse solo sobre la copia exacta

1. Mantener la allowlist con un único id sintético `library-fixture-v1`; ninguna URL o ruta proporcionada por el usuario.
2. Materializar exclusivamente el asset incluido en caché privada y obtener un `content://` temporal.
3. Lanzar `android.intent.action.VIEW` con MIME exacto `application/pdf` y flag numérico `1` (`FLAG_GRANT_READ_URI_PERMISSION`).
4. Esperar a que `startActivityAsync` resuelva al volver a la aplicación y entonces eliminar el temporal.
5. Si no hay visor, si el usuario cancela/regresa o si el launcher rechaza, conservar la selección, limpiar el temporal y mostrar fallback ES/EN; nunca abrir red ni explorador de archivos.
6. Mostrar un solo botón QA para el fixture. El botón debe permanecer ausente en la variante normal.
7. No añadir `INTERNET`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`, `MANAGE_EXTERNAL_STORAGE`, `READ_MEDIA_*` ni selector genérico de documentos.

## Archivos mínimos a cotejar en la base exacta

- `package.json`: añadir `expo-intent-launcher: ~57.0.1` sin mover dependencias ajenas.
- `package-lock.json`: conservar su versión y actualizar únicamente el requisito raíz y `node_modules/expo-intent-launcher` a `57.0.1`, con `resolved` e `integrity` oficiales. Debe generarse/cotejarse contra el lockfile exacto; no debe escribirse manualmente sin esa base.
- `src/lib/libraryPdf.ts` y `src/lib/libraryPdfAndroid.ts`: conservar allowlist, fixture y contrato ya presentes en `cc45e2f8`.
- Nuevo adaptador local de `expo-intent-launcher`, limitado a Android QA.
- Pantalla Biblioteca real de esa base: un botón QA, sin alterar Inicio ni navegación compartida.
- Pruebas focales del contrato, adaptador, visibilidad QA y lockfile.

## Matriz de prueba obligatoria

- ID fuera de allowlist: no materializa ni lanza.
- URI `file://`, `http://` o `https://`: rechazo y limpieza.
- Apertura: acción, MIME y flag exactos; limpieza solo después del retorno.
- Sin manejador: fallback y limpieza.
- Cancelar/regresar: selección conservada, sin error engañoso, limpieza.
- Reintento: un segundo intento, sin duplicar launch por doble toque.
- QA normal: botón ausente.
- Permisos: diff de `app.config.ts`/manifiesto sin permisos amplios.
- Lock: requisito `~57.0.1`, resolución `57.0.1` e integridad exacta.
- TypeScript y tests focales: verdes sobre el árbol exacto.

## Evidencia de laboratorio separada

El laboratorio en nube usa otra base (`22f7e584ae14cf24383635dbd14a215a75fd23f8`), no `cc45e2f8`. Sus pruebas de contrato fueron ejecutadas únicamente como preflight: 13/13 pasan. Cubren allowlist, URI segura, MIME, solo lectura, apertura/reapertura, ausencia de visor, reintento, doble toque, conservación de selección y limpieza. No validan lockfile, autolinking, APK ni Android nativo de la candidata requerida.

## Transferencia mínima para desbloquear

Desde la PC, transferir uno de estos artefactos sin modificarlo:

1. Preferido: desde el repositorio que contiene la rama ya comprobada, ejecutar `git bundle create come-feliz-library-cc45e2f8.bundle codex/library-pdf-candidate-05d094c5`, seguido de `git bundle verify come-feliz-library-cc45e2f8.bundle` y la huella SHA-256. Antes de transferir, confirmar que `git rev-parse codex/library-pdf-candidate-05d094c5` devuelve exactamente `cc45e2f8022f3ebfeef7054d8ca3dcc589cd6d81`.
2. Alternativa ya conocida: `cf-library-pdf-candidate-delivery/0001-feat-library-add-isolated-local-PDF-contract.patch`, verificando antes que su SHA-256 sea exactamente `94044BDACE30E2B3E23EA3F17D55EA5505AA06B11A377EB6C4FB35A75B9D8243`, junto con un bundle del padre `05d094c5` si este tampoco existe en nube.

Al recibirlo, comprobar SHA, importar en un repositorio nuevo, confirmar `git rev-parse HEAD` y `HEAD^`, y solo entonces aplicar el segundo commit del puente QA.

## Límites

No se instaló ningún paquete, no se compiló APK, no se usó Android/ZTE, no se accedió a cuentas o datos reales, no se activó tienda/cobros y no se publicó ni fusionó código.
