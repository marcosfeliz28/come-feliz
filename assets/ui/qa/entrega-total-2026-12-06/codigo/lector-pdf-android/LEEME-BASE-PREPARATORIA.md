# Lector PDF Android QA: preparación sobre 3eabb114

**Estado:** preparado y verificado en código. No es el paquete para integrar: falta reaplicar al commit exacto de `candidata-2` cuando Claude la publique.

- Base/padre único: `3eabb11491fda0643f9eda222917be188c57a6bc`.
- Origen del contrato y fixture: `cc45e2f8022f3ebfeef7054d8ca3dcc589cd6d81`.
- Cabeza de un solo commit: `d68af2e73c6fe1f5360daed1fdccc08eb3401e75`.
- Árbol: `aad860a7cda743c2b8ee1f77567ae89f5a078bcb`.
- [Bundle incremental, 12.210 bytes](lector-pdf-android-3eabb114.bundle); SHA-256 `4517c80a67b220af03879484caf29b6a42ecb3466c30d8e5d659bcb95c5bc92f`.
- PDF sintético original: SHA-256 `bff96df00dc179fff1a15bda487714218dc1dcfd6dd54c45c87f07e5956a06e8`. Se conservaron sus bytes y se declaró binario para no convertir saltos de línea en Windows.

## Verificación

1. Con la base exacta importada, `git bundle verify lector-pdf-android-3eabb114.bundle`.
2. En un árbol de trabajo de revisión: `git fetch ./lector-pdf-android-3eabb114.bundle refs/heads/dot/pdf-android-3eabb114`. Confirmar la cabeza y el árbol anteriores, `HEAD^ = 3eabb11491fda0643f9eda222917be188c57a6bc` al consultar el commit importado, y un solo commit en el rango. No fusionar este paquete provisional.
3. Pasaron **36 pruebas en 7 suites** de lector y Diagnóstico en la PC. TypeScript sin emitir y ESLint focal sin avisos; `git diff --cached --check` limpio. La dependencia resuelta `expo-intent-launcher@57.0.1` está bajo el requisito `~57.0.1` y no declara permisos Android. No se cambió configuración nativa. Se comprobó con componentes que el botón sólo aparece bajo la identidad nativa Android `com.marcosfeliz.comefeliz.qa`, en la ruta existente **Ajustes → Diagnóstico técnico**, no en la app normal ni .dev. No se agregó ruta pública.
4. Sin APK compilada, instalación, ZTE, prueba real de apertura, verificación del manifiesto combinado ni suite completa. Sin recetario, integración ni publicación por parte de Dot.
