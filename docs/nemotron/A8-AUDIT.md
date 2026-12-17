# A8 - npm audit --omit=dev (rehacer)

- Fecha: 2026-12-14
- Base: b1b754b (nemotron/trabajo-1, post A4)
- Comando por proyecto: `npm audit --omit=dev` (+ `--json` para parseo)
- Nota: NO se actualizo nada. Solo lectura.

## Resumen

| Proyecto | dir | exit code | critical | high | moderate | low | info | total | deps prod | deps total |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| app | (repo root, package.json) | 1 | 1 | 8 | 19 | 0 | 0 | 28 | 714 | 1146 |
| server | server/ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 8 | 178 |
| coach-app | coach-app/ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 85 |

## Salida cruda (primeras 15 lineas) y exit code

### app (npm audit --omit=dev)
```text
# npm audit report

cross-spawn  7.0.0 - 7.1.0
Severity: critical
cross-spawn: Command injection on Windows when spawning batch files - https://github.com/advisories/GHSA-ghv9-86vm-4v8m
cross-spawn: Argument injection on Windows via backslashes before a double quote - https://github.com/advisories/GHSA-m6qr-m48x-3xhh
cross-spawn: Command injection on Windows when the command is not a plain program name or path - https://github.com/advisories/GHSA-w3gc-668g-rf8f
fix available via `npm audit fix`
node_modules/cross-spawn

css-what  2.0.0 - 8.0.0
Severity: moderate
css-what accepts and re-emits raw CSS structural delimiters in selectors (scope-escape / CSS injection in consumers) - https://github.com/advisories/GHSA-4x64-245j-54h4
css-what: Deeply nested selectors overflow the parser call stack - https://github.com/advisories/GHSA-2xp8-p559-r942
css-what: Serializing deeply nested selector ASTs exhausts the call stack - https://github.com/advisories/GHSA-9j36-46c5-8qff

```
- Exit code: 1

### server (npm audit --omit=dev)
```text
found 0 vulnerabilities

```
- Exit code: 0

### coach-app (npm audit --omit=dev)
```text
found 0 vulnerabilities

```
- Exit code: 0

## Detalle
Ver `docs/nemotron/A8-AUDIT.csv` (28 filas, solo app; server/coach-app sin vulnerabilidades).

## Hallazgo clave vs dictamen anterior
- Dictamen previo marcaba "0 vulnerabilidades" para app/server/coach-app y pedia salida cruda porque un 0 exacto suele indicar `npm audit` fallo sin red.
- Rehecho real: **app = 28 vulnerabilidades (1 critical, 8 high, 19 moderate)**; **server = 0**; **coach-app = 0**. Exit codes: app=1, server=0, coach-app=0.
- La salida cruda de app confirma que npm audit SI corrio y reporto advisories (no fue "fallo sin red").
