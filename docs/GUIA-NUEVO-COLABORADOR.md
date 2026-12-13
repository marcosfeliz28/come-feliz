# Guía para Nuevo Colaborador - Come Feliz

Generado: 2026-12-13

## 1. Clonar el repositorio

```bash
git clone https://github.com/marcosfeliz28/come-feliz.git
cd come-feliz
```

## 2. Instalar dependencias

```bash
npm install
```

**Probado**:
```
up to date, audited 1110 packages in 56s

199 packages are looking for funding
  run `npm fund` for details

47 vulnerabilities (38 moderate, 8 high, 1 critical)

To address issues that do not require attention, run:
  npm audit fix

To address all issues (including breaking changes), run:
  npm audit fix --force

Run `npm audit` for details.
```

## 3. Verificar TypeScript

```bash
npx tsc --noEmit
```

**Probado**:
```
ERROR: src/lib/__tests__/aiRows.test.ts(9,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(15,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(21,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(27,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(33,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; extra: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; extra: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(34,20): error TS2339: Property 'id' does not exist on type 'AiRow'.
src/lib/__tests__/aiRows.test.ts(36,20): error TS2339: Property 'kcal' does not exist on type 'AiRow'.
src/lib/__tests__/coachTips.test.ts(16,37): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(30,37): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(32,24): error TS2339: Property 'id' does not exist on type 'CoachTip'.
src/lib/__tests__/coachTips.test.ts(33,24): error TS2339: Property 'id' does not exist on type 'CoachTip'.
src/lib/__tests__/coachTips.test.ts(45,45): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(46,21): error TS2339: Property 'id' does not exist on type 'CoachTip'.
src/lib/__tests__/coachTips.test.ts(54,43): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(55,43): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(56,19): error TS2339: Property 'id' does not exist on type 'CoachTip'.
src/lib/__tests__/coachTips.test.ts(57,19): error TS2339: Property 'id' does not exist on type 'CoachTip'.
src/lib/__tests__/coachTips.test.ts(59,43): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(60,19): error TS2339: Property 'id' does not exist on type 'CoachTip'.
src/lib/__tests__/coachTips.test.ts(65,45): error TS2345: Argument of type '{ id: string; topic: string; text: string; }[]' is not assignable to parameter of type 'readonly CoachTip[]'.
  Type '{ id: string; topic: string; text: string; }' is missing the following properties from type 'CoachTip': es, en
src/lib/__tests__/coachTips.test.ts(66,21): error TS2339: Property 'id' does not exist on type 'CoachTip'.
```

## 4. Ejecutar tests

```bash
npx jest --passWithNoTests
```

**Probado**:
```

```

## 5. Estructura mínima del proyecto

Archivos y carpetas clave que deben existir:

- ✅ `package.json`
- ✅ `tsconfig.json`
- ✅ `app.config.ts`
- ✅ `server/src/index.ts`
- ✅ `server/src/env.ts`
- ✅ `server/src/router.ts`
- ✅ `src/app/_layout.tsx`
- ✅ `src/lib/types.ts`

## 6. Reglas de "no tocar"

Los siguientes archivos/carpetas NO deben modificarse sin autorización expresa:

- ✅ `assets/brand-c/`
- ✅ `server/migrations/`
- ✅ `src/data/foods-latam.ts`

## 7. Comandos útiles

```bash
# Iniciar servidor de desarrollo (Expo)
npx expo start

# Ejecutar servidor local (Cloudflare Worker)
npx wrangler dev server/src/index.ts

# Verificar lint
npx expo lint

# Verificar tipos
npx tsc --noEmit

# Ejecutar tests
npx jest
```

## 8. Variables de entorno

Copiar `server/.dev.vars.example` a `server/.dev.vars` y completar los valores:

```bash
cp server/.dev.vars.example server/.dev.vars
# Editar server/.dev.vars con tus valores
```

## 9. Flujo de trabajo habitual

1. Crear rama: `git checkout -b feature/nombre`
2. Hacer cambios
3. Verificar: `npx tsc --noEmit && npx jest`
4. Commit: `git add . && git commit -m "mensaje"`
5. Push: `git push origin feature/nombre`
6. Crear Pull Request

---

## Probado (resultados de la generación)

**Fecha**: 2026-12-13

**npm install**: ✅ OK
**npx tsc --noEmit**: ❌ FALLÓ

```
src/lib/__tests__/aiRows.test.ts(9,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(15,30): error TS2345: Argument of type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }[]' is not assignable to parameter of type 'AiItem[]'.
  Type '{ id: string; name: string; grams: number; kcal: number; protein: number; carbs: number; fat: number; check: string; }' is missing the following properties from type 'AiItem': portion, calories, confidence
src/lib/__tests__/aiRows.test.ts(21,30): error TS2345: Argument of type '{ id
```
**npx jest**: ✅ OK
**Estructura**: ✅ OK - Todos los archivos requeridos existen
**No-tocar**: Archivos de no-tocar detectados: assets/brand-c/, server/migrations/, src/data/foods-latam.ts
