# candidata-2 · Come Feliz (puntos 1–5 + copias de seguridad) — para el Encargo 32

**Solo QA. Compilar SOLO la variante `APP_VARIANT=qa` (paquete `com.marcosfeliz.comefeliz.qa`). No tocar la app normal, no publicar, no fusionar.**

- Bundle: `candidata-2-defd3a51.bundle`, 2139156 bytes, SHA-256 `ee16238b712b0054b9e0dbf663cedbe5c15ac6bb9ca414179092f9d7d0764bfe`.
- Cabeza `defd3a51a9c2e25716035016a44cacb76a0411e4`, árbol `497f468fdc0ddf6b59626def215f85993d1102f9`, rama `candidata-2`.
- Requisitos: b9c7fa07, ab7eac10 y 5f317d63, que ya están en `claude/expo-calorie-counter-app-8ltevm`.
- Respaldo ficticio para el paso 5: `respaldo-ficticio-esquema10.json`, SHA-256 `838fd466…8912`. Tiene 6 series, 1 rutina y datos inventados. **Restaurarlo reemplaza el diario de la app QA**: hazlo al final del paso 5.

## Cómo traerla
```
git fetch origin claude/expo-calorie-counter-app-8ltevm
git bundle verify assets/ui/qa/candidata-2/candidata-2-defd3a51.bundle
git fetch assets/ui/qa/candidata-2/candidata-2-defd3a51.bundle candidata-2:candidata-2
git worktree add ../cf-candidata-2 candidata-2
cd ../cf-candidata-2 && npm ci && npm run verify:qa-config
```
Compilar con el perfil `qa` de `eas.json` en local (`eas build --local --profile qa --platform android`) o con el procedimiento local que ya usa la PC, siempre con `APP_VARIANT=qa`. Antes de instalar, confirmar que el paquete es `com.marcosfeliz.comefeliz.qa`.

## Contenido sobre candidata-1
- **Código de Windows de Dot (`ae7434a7`):**
  - reloj, Chequeo y contador;
  - rótulo «Isquiotibiales»;
  - espaciado compacto bajo 360 dp;
  - Macros Avanzado solo QA y sin compras;
  - variante QA aislada (sin permisos, sin red de producción, `allowBackup` apagado).
- **Datos «de antes»:** las series y rutinas de antes en este teléfono se ven siempre. La persona las añade a su perfil con confirmación explícita y puede deshacerlo.
- **Copias de seguridad reabiertas, con confirmación:**
  - antes de escribir se hace una copia de seguridad automática;
  - si la restauración falla a mitad, no cambia nada;
  - «Deshacer» deja todo exactamente como estaba;
  - las series y rutinas que trae la copia se suman como «de antes».
- **Pequeños arreglos:**
  - la barra de Deshacer ya no se queda pegada;
  - el editor de rutinas no pierde el borrador;
  - textos en ES/EN.

## Verificado en la nube
- `tsc` 0, ESLint 0.
- **Jest 240/240 suites, 2142 pruebas aprobadas** (2 omitidas).
- `verify:qa-config` OK.
- `verify:store` BLOQUEADO, como se espera (derechos de las fotos de suplementos).
- Barra, Registrar y `metro.store-stubs.js` iguales que en candidata-1.
- Revisión independiente (Fable): **APTA PARA QA**, sin bloqueos.

## No probado
Nada en Android: eso es el Encargo 32.
