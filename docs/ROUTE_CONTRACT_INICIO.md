# Contrato de Inicio y rutas — 2 dic 2026

Base canónica: `marcosfeliz28/come-feliz@4489c6a6d9a07b5003b9120690c7854a0d5e2acf`
Rama fuente: `origin/claude/expo-calorie-counter-app-8ltevm`

## Invariantes

- Hay un solo Inicio global: `/`.
- Inicio no monta pantallas con diario, medidas, mensajes, compras, planes entregados ni intake.
- Sin perfil, una entrada de área redirige a `/onboarding?returnTo=<ruta-permitida>` antes de montar el módulo.
- Con perfil, las rutas y datos existentes continúan sin migración.
- `/intake`, `/add` y las demás pantallas de datos siguen bajo el guard existente.
- Las áreas no comparten una barra inferior global. Cada frente es dueño de sus controles locales.
- Atrás usa historial si existe; sin historial vuelve a `/`. Inicio descarta la pila del área mediante `dismissTo('/')`.
- Android Back conserva el comportamiento nativo con historial; un deep link sin historial vuelve a Inicio; en Inicio puede cerrar la app.

## IDs de integración esperados

| ID estable | Ruta | Dueño del contenido / controles locales | Nota |
| --- | --- | --- | --- |
| `home` | `/` | Inicio/armazón | Única raíz global |
| `macros.overview` | `/today` | frente Macros | Antes era `(tabs)/index.tsx`; se renombra sin cambiar su contenido funcional |
| `macros.log` | `/log` | frente Macros | Entrada/registro existente |
| `movement.overview` | `/training` | frente Ejercicios/Rutinas | El parche local de ese frente manda; este parche no edita el módulo |
| `movement.routines` | `/routines` | frente Ejercicios/Rutinas | Ruta existente protegida |
| `movement.library` | `/exercises` | frente Ejercicios/Rutinas | Ruta existente protegida |
| `plans.overview` | `/plans` | frente Planes | Sin redirección automática desde Inicio |
| `coach.overview` | `/coach` | frente Coach | Mensajes/datos siguen protegidos |
| `progress.overview` | `/progress` | frente Progreso | Medidas/datos siguen protegidos |
| `settings.overview` | `/settings` | Ajustes | Preferencia histórica `startTab` se conserva en almacenamiento, pero ya no redirige Inicio |
| `setup.profile` | `/onboarding` | Inicio/armazón | Acepta solo `returnTo` de la allowlist |
| `service.intake` | `/intake` | Coach/Planes | No se fusiona con perfil ni onboarding |

## Rutas admitidas por `returnTo`

`/`, `/today`, `/log`, `/training`, `/plans`, `/coach`, `/progress`, `/settings`.

Cualquier URL externa, query privada o ruta no incluida vuelve a `/`.

## Integración con otros frentes

1. El parche de Ejercicios/Rutinas debe conservar `/training` como entrada y sus barras locales; no debe reintroducir `EdTabBar` en `(tabs)/_layout.tsx`.
2. Macros puede añadir sus controles locales entre `/today` y `/log`, sin volver a hacer de `/today` la raíz `/`.
3. Planes puede enlazar detalle, compra e intake desde `/plans`; ninguna de esas rutas debe volverse pública.
4. Los frentes deben usar `router.push` al cruzar áreas, `router.replace` para cambiar una vista local equivalente y `dismissTo('/')` para Inicio.
5. Los nombres de la carpeta `(tabs)` son heredados; el layout ahora es un Stack sin barra global. Renombrar el grupo es opcional y queda fuera de este parche para reducir conflictos.

### Destinos aportados por los otros candidatos

El SHA base todavía no contiene estas rutas, así que este parche no crea aliases vacíos ni enlaces rotos. Al integrar los candidatos, actualizar `AREA_ROUTES`, la allowlist y sus pruebas en un solo commit:

| ID de integración | Ruta candidata | Alias activo en esta base | Regla de privacidad |
| --- | --- | --- | --- |
| `macros.overview` | `/macros` | `/today` | El invitado no monta el diario ni entradas personales |
| `library.overview` | `/library` | `/training` | Solo el catálogo explícitamente público puede abrirse sin perfil; rutinas creadas o entregadas siguen protegidas |
| `coach-area.plans` | `/coach-area/plans` | `/plans` | Planes entregados y compras siguen protegidos |
| `coach-area.challenges` | `/coach-area/challenges` | sin alias directo en Inicio | Retos personales siguen protegidos |
| `coach-area.coach` | `/coach-area/coach` | `/coach` | Chat, revisiones e intake siguen protegidos |

No se debe mapear `/library` a `/routines` ni `/coach-area/coach` a `/chat`: esos destinos mezclan catálogo público con datos privados.

Revisión concreta de los candidatos compartidos:

- Biblioteca ya corta en su `library/_layout.tsx` cuando no hay perfil.
- Macros no lee el perfil cuando falta y muestra solo un aviso local; su acción de configuración todavía debe alinearse con `returnTo`.
- El candidato `coach-area/_layout.tsx` no trae guard de perfil. Antes de registrarlo, añadir `<Stack.Screen name="coach-area" />` dentro del `Stack.Protected guard={hasProfile}` raíz o un `Redirect` local equivalente que ocurra antes de `Slot`, `RoutineDeliveryCard` y cualquier consulta. No añadir `/coach-area/*` a `AREA_ROUTES` ni a `returnTo` hasta cumplirlo.

## Pendiente de integración conocido

La pantalla existente de Ajustes aún muestra «Al abrir la app», aunque `startTab` queda deliberadamente inerte para que `/` sea estable. Este parche no edita el módulo Ajustes por límite de alcance. Al integrar, ese frente debe ocultar o relabelar el control sin borrar la clave persistida, para no alterar backups antiguos.
