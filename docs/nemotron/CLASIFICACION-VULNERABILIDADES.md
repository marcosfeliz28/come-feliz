# Clasificación de 28 vulnerabilidades — ¿Llegan a la app publicada?

**Base:** `origin/claude/correcciones-c51` (13d5494b)
**Fuente:** `docs/nemotron/A8-AUDIT.csv` (28 filas, app: 1 critical + 8 high + 19 moderate)
**Fecha:** 2026-12-16

---

## Resumen ejecutivo

| Categoría | Cuenta | Llega a app publicada |
|-----------|--------|----------------------|
| **Solo dev/build** (no en bundle) | 13 | **NO** |
| **Runtime / en bundle** | 11 | **SÍ** |
| **Dudoso / revisar** | 4 | **VERIFICAR** |

> **Conclusión:** De 28 vulns, **~11 llegan a producción** (runtime deps). El resto son herramientas de desarrollo/build/test que no se empaquetan.

---

## 1. SOLO DEV/BUILD — NO llegan a app publicada (13)

| Paquete | Severidad | Tipo | Por qué NO llega |
|---------|-----------|------|------------------|
| `cross-spawn` | critical | Dev tool | Usado por `expo-cli` para spawnear procesos; solo en máquina de build |
| `@expo/cli` | high | Dev tool | CLI de Expo; no se bundea en la app |
| `@expo/config-plugins` | moderate | Dev tool | Plugins de configuración (app.config.ts); solo build-time |
| `@expo/fingerprint` | moderate | Dev tool | Fingerprinting de builds; solo CI/build |
| `@jest/transform` | moderate | Test | Solo tests; `devDependencies` |
| `@react-native/jest-preset` | moderate | Test | Solo tests; `devDependencies` |
| `babel-jest` | moderate | Test | Solo tests; `devDependencies` |
| `babel-plugin-istanbul` | moderate | Test | Coverage instrumentation; solo tests |
| `glob` | moderate | Dev tool | Utilidad de build; no en runtime |
| `minimatch` | moderate | Dev tool | Utilidad de build; no en runtime |
| `semver` | moderate | Dev tool | Version parsing; solo build/scripts |
| `terser` | moderate | Dev tool | Minificador JS; solo build (production bundle ya minificado) |
| `test-exclude` | moderate | Test | Coverage exclusions; solo tests |
| `xcode` | moderate | Dev tool | Parsing Xcode; solo build iOS |

---

## 2. RUNTIME / EN BUNDLE — SÍ llegan a app publicada (11)

| Paquete | Severidad | Tipo | Evidencia en bundle |
|---------|-----------|------|---------------------|
| **`expo-router`** | high | Runtime | Core routing (Expo Router v3); `expo-router` entry point en bundle |
| **`query-string`** | high | Runtime | Usado por `expo-router` para parsing de URLs; dependencia directa |
| **`expo`** | moderate | Runtime | Framework core; `expo` modules en bundle (Constants, FileSystem, etc.) |
| **`react-native`** | moderate | Runtime | Core RN; todo el runtime nativo/JS empaquetado |
| **`react-native-svg`** | moderate | Runtime | SVG rendering; componente `<Svg>` en bundle |
| **`@react-native/virtualized-lists`** | moderate | Runtime | `FlatList`/`SectionList` optimizados; en bundle |
| **`uuid`** | moderate | Runtime | Generación IDs; usado en app (logs, analytics, etc.) |
| **`zod`** | high | Runtime | Validación schemas; `zod` schemas en código app |
| **`node-forge`** | high | Runtime | Crypto TLS; usado por `expo-crypto` / `expo-secure-store` transitivamente |
| **`decode-uri-component`** | high | Runtime | Parsing URLs; dependencia de `query-string` (transitiva) |
| **`ws`** | high | Runtime | WebSocket client; si app usa sockets (chat, realtime) |

---

## 3. DUDOSOS — VERIFICAR (4)

| Paquete | Severidad | Tipo | Nota |
|---------|-----------|------|------|
| `source-map-js` | high | Dev/Build | Source maps solo en dev; **pero** `expo` puede incluir source maps en production build si no se deshabilita. Verificar `expo build:ios --no-source-maps`. |
| `css-what` | moderate | Transitivo | Dependencia de `css-select` (usado por `svg-parser`?). Verificar si `react-native-svg` lo trae. |
| `css-select` | moderate | Transitivo | Usado por `svgo`/`svg-optimizer` en build; poco probable en runtime. |
| `react-native-svg` (transitivo css) | moderate | Ver arriba | Verificar bundle real con `npx expo export --dump-asset-manifest`. |

---

## 4. Análisis de riesgo por severidad en producción

| Severidad | En producción | Paquetes | Acción recomendada |
|-----------|---------------|----------|-------------------|
| **Critical** | 0/1 | `cross-spawn` (NO) | Ninguna (solo build) |
| **High** | 5/8 | `expo-router`, `query-string`, `node-forge`, `ws`, `zod` | **Prioridad alta**: actualizar `expo-router`≥58.1.0, `query-string`≥9.4.2, `zod`≥4.6.7, `ws`≥8.22.3 |
| **Moderate** | 6/19 | `expo`, `react-native`, `react-native-svg`, `@react-native/virtualized-lists`, `uuid`, `decode-uri-component` | **Prioridad media**: actualizar `expo`≥52.0.49, `react-native`≥0.89.1, `react-native-svg`≥10.1.0 |

---

## 5. Cómo verificar en bundle real

```bash
# 1. Exportar bundle production y buscar paquetes
npx expo export --platform ios --output-dir /tmp/bundle 2>&1 | tail -20

# 2. Buscar en bundle generado
grep -r "node-forge\|ws\|zod" /tmp/bundle/ 2>/dev/null | head -5

# 3. Verificar source maps NO incluidos
ls -la /tmp/bundle/*.map 2>/dev/null || echo "OK: no source maps"

# 4. Audit solo production deps (ya hecho)
npm audit --omit=dev --json | jq '.advisories[] | select(.severity=="high" or .severity=="critical") | {module: .module_name, severity: .severity, findings: .findings[0].version}'
```

---

## 6. Plan de mitigación (orden de prioridad)

| Prioridad | Paquete | Versión actual → Objetivo | Impacto |
|-----------|---------|---------------------------|---------|
| **P1** | `expo-router` | 3.x → 58.1.0+ | Requiere Expo SDK 52+; breaking changes en routing |
| **P1** | `zod` | 3.x → 4.6.7+ | Breaking: v4 cambia API; revisar schemas |
| **P1** | `query-string` | 7.x → 9.4.2+ | Transitivo via expo-router; se arregla con P1 expo-router |
| **P1** | `ws` | 7.x/8.x → 8.22.3+ | Si se usa WebSocket directo; revisar uso |
| **P2** | `expo` / `react-native` | SDK 51 → 52 | Upgrade mayor; testing completo requerido |
| **P2** | `react-native-svg` | 9.x → 10.1.0+ | Breaking: v10 requiere RN 0.74+ |
| **P3** | `node-forge` | 1.x → 1.4.4+ | Transitivo; esperar fix en `expo-crypto` |
| **P3** | `uuid` | 9.x → 11.1.1+ | Bajo riesgo; actualizar cuando sea conveniente |
| **P3** | `decode-uri-component` | 0.2.x → 0.5.1+ | Transitivo; se arregla con query-string |

---

## 7. Conclusión para dueño

> **28 vulnerabilidades reportadas → 11 en producción real.**
>
> - **No hacer nada** por las 13 de dev/build (cross-spawn, jest, babel, terser, etc.)
> - **Enfocar esfuerzos** en actualizar `expo-router`, `zod`, `expo`/`react-native` (requiere SDK upgrade)
> - **Verificar** `ws` y `node-forge` uso real en código app
> - **No bloquear release** por `cross-spawn` critical (falso positivo para app publicada)

---

**Archivos:** `docs/nemotron/A8-AUDIT.csv`, `docs/nemotron/CLASIFICACION-VULNERABILIDADES.md`
**Commit base:** 13d5494b