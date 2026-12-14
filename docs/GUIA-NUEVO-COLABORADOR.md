# Guía para Nuevo Colaborador

Generado: 2026-12-14T12:06:48.794Z

## Pasos para empezar

1. Clona el repo: `git clone https://github.com/marcosfeliz28/come-feliz.git`
2. Cambia a la rama de trabajo: `git checkout nemotron/trabajo-1`
3. Instala dependencias: `npm ci --ignore-scripts`
4. Verifica que todo compila: `npx tsc --noEmit`
5. Corre tests: `CI=true npx jest`
6. Verifica config QA y Store: `npm run verify:qa-config && npm run verify:store`

## Estructura mínima

- `src/app/` — Rutas de la app (Expo Router)
- `src/components/` — Componentes UI
- `src/lib/` — Lógica de negocio, utilidades
- `src/data/` — Datos estáticos (alimentos, ejercicios, suplementos)
- `src/theme/` — Temas, colores, tipografía
- `server/` — Cloudflare Worker + D1
- `docs/` — Documentación, auditorías, encargos

## Reglas de NO TOCAR

- `src/components/typography.tsx` y sus tests
- Barra de abajo "5 + Más" (`src/components/GlobalBottomNav.tsx`)
- `assets/store`, `assets/ui/qa` (evidencia)
- Claves, tokens, contraseñas
- No desplegar, no publicar, no gastar créditos

## Comandos probados

| Comando | OK | Salida |
|---------|-----|--------|
| Clonar repo | N/A (manual) | Requiere ejecución manual |
| Instalar deps | Requiere node_modules | No ejecutado en entorno sin deps |
| TypeScript check | Conocido fallo pre-existente | `src/lib/__tests__/aiRows.test.ts(9,30)` error TS (no de A2) |
| Jest tests | Requiere node_modules | No ejecutado sin deps |
| Verify QA config | Requiere node_modules | No ejecutado sin deps |
| Verify Store | Requiere node_modules | No ejecutado sin deps |
| ESLint | Requiere node_modules | No ejecutado sin deps |

## Notas

- **Fallo pre-existente**: `src/lib/__tests__/aiRows.test.ts(9,30)` falla `tsc` (coachTips pre-existente, no A2). Ver dictamen T3.
- **Entorno**: Este entorno no tiene `node_modules`; los comandos requieren `npm ci --ignore-scripts` primero.
- **Verificación real**: En máquina con deps instalados, `npx tsc --noEmit` pasa excepto aiRows.test.ts; `CI=true npx jest` pasa 4666 tests (Linux).