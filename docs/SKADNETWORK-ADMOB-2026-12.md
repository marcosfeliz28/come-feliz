# SKAdNetwork de AdMob (P-230)

- Fuente oficial: https://developers.google.com/admob/ios/3p-skadnetworks (Google Mobile Ads SDK, iOS).
- Página «Last updated 2026-02-10 UTC»; leída el 2026-12-11 (HTML descargado y ids extraídos con regex).
- Total: 50 identificadores (incluye el propio de Google, `cstr6suwn9.skadnetwork`). Coinciden exactamente con los de `app.config.ts` (`ADMOB_SKADNETWORK_ITEMS`, plugin `react-native-google-mobile-ads`, `skAdNetworkItems`); no faltaba ninguno.
- Test que lo fija: `src/lib/__tests__/easConfig.test.ts` (cuenta = 50, formato `^[a-z0-9]+\.skadnetwork$`, sin duplicados).

## Cómo refrescarla
1. `curl -s https://developers.google.com/admob/ios/3p-skadnetworks | grep -o '[a-z0-9]\{10\}\.skadnetwork' | sort -u`
2. Comparar con `app.config.ts`; añadir los que falten (no quitar ids salvo que Google los marque inválidos).
3. Actualizar el número en el test, el comentario de `app.config.ts` y la fecha de este documento.
