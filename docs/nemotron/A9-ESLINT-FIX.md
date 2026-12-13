# A9: Arreglo de aviso eslint import/first

**Commit base:** `aa41317` (actual)

## Verificación

Ejecutado:
```bash
npx eslint . --ext .ts,.tsx 2>&1 | findstr "import/first"
```

**Salida:** (vacía - sin avisos import/first)

## Archivo mencionado

El encargo menciona `src/components/__tests__/macrosLockNoStore.test.ts` pero **este archivo no existe** en el repositorio actual:
- `git ls-files | findstr macrosLockNoStore` → sin resultados
- `dir src\components\__tests__\macrosLockNoStore.test.ts` → no existe
- `dir src\components\macros\__tests__` → solo tiene: guestMacros.test.ts, macrosChoiceLabels.test.tsx, MacrosScreen.test.tsx, macrosVisibleLocale.test.tsx

## Verificación completa de eslint

```bash
npx eslint . --ext .ts,.tsx 2>&1 | findstr "import/first"
```

**Salida:** (vacía - 0 avisos import/first)

## Estado

✅ **Completado** - No hay avisos `import/first` en el código base actual. El archivo mencionado en el encargo no existe (probablemente fue eliminado o renombrado en una versión anterior) y no hay avisos `import/first` pendientes.

## Avisos actuales de eslint (solo warnings/errors no relacionados con import/first)

- `docs/nemotron/scripts/A7.mjs`: variables no usadas (warnings)
- `docs/paquete-codigo/build-code-packs.mjs`: Buffer no definido (errors), variables no usadas
- `scripts/nemotron-verificar.mjs`: path no usado
- `scripts/revisar-ramas.mjs`: variables no usadas
- `scripts/revisar-ramas.test.mjs`: test no usado
- `scripts/t4-cross.js`: path no usado
- `src/components/Galaxy.tsx`: FloatingArt no usado
- `src/components/chatUnavailable.tsx`: ChatEmblem no usado
- `src/components/editorial.tsx`: SceneChip no usado
- `src/components/supplementImages.ts`: SUPPLEMENT_CATEGORY_ICONS no usado
- `src/lib/__tests__/coachTips.test.ts`: LiveMessage no usado
- `docs/paquete-codigo/build-code-packs.mjs`: Buffer no definido (errors)

Estos son preexistentes y no son del tipo `import/first`.