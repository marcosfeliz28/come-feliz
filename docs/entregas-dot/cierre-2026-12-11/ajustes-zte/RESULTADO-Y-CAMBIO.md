# Corrección de texto ampliado — resultado y cambio para revisión

**Verificado en QA física, no integrado.** La reproducción original fue sobre la C25 exacta `2bcc77f548b7835ad853d67bed4f1e51ad90c532`. El commit local que contiene la corrección focalizada es `fd63781f2f67f9e0728047139d165b1653ed08b5`. No se ha verificado aquí el padre exacto del parche; no asumir que aplica directamente sobre C25 limpia o C26.

## Cambio focalizado

En `src/components/ajustesEditorial.tsx`, en `SystemSettingRow`, el grupo de foto y título dentro de `system-setting-label` ya está en una fila que envuelve. Junto a `flexBasis: large ? '100%' : 0`, cambiar **solo el `flexShrink` de ese grupo** de `1` a:

```tsx
flexShrink: large ? 0 : 1,
flexBasis: large ? '100%' : 0,
```

Así el estado no comprime la palabra «movimiento» al lado de la imagen cuando la fuente es grande. Se preservan escala global, navegación y etiqueta accesible. En `src/components/__tests__/settingsRowLayout.test.tsx`, exigir que el grupo de la primera línea tenga a la vez `flexBasis === '100%'` y `flexShrink === 0` en ambos temas. Si el destino no contiene la estructura descrita, revisar el parche completo al recuperarlo en lugar de trasplantar a ciegas.

## Evidencia ejecutada

- ZTE: PASA al 130 % y 200 %, temas claro y oscuro. C57 S: PASA al 130 % (control).
- Jest: 33/33; TypeScript: PASA. No certifica otras funciones ni TalkBack.
- APK aislada `com.marcosfeliz.comefeliz.qa`, SHA-256 `EF9C6C103EA8FB78FFA17CE4042522684195709D2CB02403896EF828E66878C4` cotejado con ambos APK extraídos. Misma firma, `firstInstallTime` conservado; no se borraron datos. Se restauró la escala a 100 % en ambos equipos.
- Parche original `0001-Fix-large-font-system-setting-row-wrap.patch`, SHA-256 `46EFB35AEA9F4063F069B675F647B70C1A2007D09E3E2B6CB1AB97E167BAFE1F`. Parche original y capturas **no adjuntos todavía**: Windows se desconectó durante la entrega. Este documento es un resumen implementable, no el parche original ni una entrega de las imágenes. 

## Entrega final (actualiza el estado anterior)

El 11 de diciembre se recuperaron [el parche original y cinco capturas](https://github.com/marcosfeliz28/come-feliz/commit/13f122a0681b05d9ffeba67aec95635ea86f606d). Se verificó la huella SHA-256 remota del parche y que el padre de `fd63781f` es C25 exacta (`2bcc77f548b7835ad853d67bed4f1e51ad90c532`). Claude fue avisado en la sala. Esto cierra la entrega de evidencia, no la integración ni las pruebas de ninguna candidata posterior.
