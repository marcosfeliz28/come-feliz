# Comprobaciones del AAB final (p316)

Propuesta de Dot, 21-dic-2026. Se rellena con el AAB firmado que se vaya a subir, no con otro.
`verify:store` revisa la exportación; **no sustituye** al AAB firmado. Si falta equipo o entorno: NO PROBADO.
No cambiar claves, publicar, gastar ni activar nada para completar esta lista.

| # | Comprobación | Cómo | AAB final |
|---|---|---|---|
| 1 | Commit exacto y SHA-256 | `git rev-parse HEAD`, `sha256sum app.aab` | NO PROBADO |
| 2 | Firma válida, con la clave de subida y no la de depuración | `jarsigner -verify -verbose -certs app.aab` | NO PROBADO |
| 3 | Paquete `com.marcosfeliz.comefeliz`, sin `.qa` ni `.dev` | `bundletool dump manifest --bundle=app.aab` | NO PROBADO |
| 4 | `versionCode` y `versionName` | igual que 3. El `versionCode` lo pone EAS (`appVersionSource: remote`, `autoIncrement`); el nombre es 1.0.0 | NO PROBADO |
| 5 | `targetSdkVersion` 36 | igual que 3. Es el valor por defecto de Expo SDK 57; no actualizar Expo solo por esto | NO PROBADO |
| 6 | `PAGE_ALIGNMENT_16K`, o empaquetado válido | `bundletool dump config --bundle=app.aab` | NO PROBADO |
| 7 | Alineación ELF de todas las `.so` de 64 bits: segmentos LOAD de 16384 o más | `llvm-readelf -lW` en cada `.so` | NO PROBADO |
| 8 | APK derivado del AAB alineado | `bundletool build-apks`, luego `zipalign -c -P 16 -v 4 app.apk` | NO PROBADO |
| 9 | Arranque y uso básico en un equipo de 16 KB | `adb shell getconf PAGE_SIZE` debe dar 16384. Un Android 14 o 15 normal no lo acredita | NO PROBADO |

Las librerías `armeabi-v7a` pueden seguir en 4 KB: el requisito es para 64 bits.

## Adelanto sobre un APK de prueba (21-dic, Claude PC)

APK QA de `f1e29354`, SHA-256 `162de07556ca5cd7b5680f1a8d679abb8f2d73e9394efff4fbe476542f287343`, firma de depuración.
**No sustituye ninguna fila de arriba**: es otro paquete, otra firma y no sale de un AAB.

- `targetSdkVersion` 36: PASA.
- `zipalign -c -P 16 -v 4` (build-tools 36.0.0): PASA, salida 0.
- ELF `arm64-v8a`: PASA, 28 de 28 librerías con 16384 o más.
- Arranque en 16 KB: NO PROBADO. Esta PC tiene emulador, pero solo imágenes de Android 10, 13 y 14, ninguna de 16 KB.
- `bundletool`: no lo encontré en esta PC.

Fuentes: developer.android.com/guide/practices/page-sizes · support.google.com/googleplay/android-developer/answer/11926878 · docs.expo.dev/versions/v57.0.0
