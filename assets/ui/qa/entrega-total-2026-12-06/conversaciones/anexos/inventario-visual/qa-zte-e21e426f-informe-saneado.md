# QA físico ZTE — candidato e21e426f

Fecha: 2026-12-02

## Procedencia

- Checkout: `[ruta local omitida]\cf-fase2-candidate-integrated`
- HEAD: `e21e426f36118acbcc221c815eb047c64a6efc4a`
- árbol: `d88f5a38ba4e7411a26774341266b1ff182c63c1`
- dispositivo autorizado: ZTE Z2473, serial `[serie omitida]`
- paquete probado: `com.marcosfeliz.comefeliz.dev`, versión `1.0.0`
- manifiesto SHA-256: `4F1C9F6EAE4857F3B00EF35B2EBFE946685CFCCA17C3F65128D3FF24E9C6EE33`
- bundle SHA-256: `FC05C502897215A1C13DCACB0B6D39D996EDEB6AC8CA9D827FDDE81AF034C452`
- source map SHA-256: `272914C303E75F6E7894E63D00BC760D9CC5ACBF84126344238FD098AB4F0D07`
- El mapa contiene rutas del checkout candidato, incluidas `coach-area`, `Atlas3D`, `exerciseStillSafety` y `ownExercises`.

## Resultado físico consolidado

- PASS: arranque en frío con la BD existente, sin pantalla «Reintentar» una vez corregido el relay IPv6 del runner; el primer fallo fue del enlace de Metro, no de la app.
- PASS: Inicio único sin formulario; perfil ficticio preexistente `Q` conservado.
- PASS: Macros Simple en unidades métricas e imperiales; ida/vuelta a Avanzado muestra puerta de derechos y compra inactiva.
- PASS: Coach/Planes separados, vista previa de glúteo y checkout inactivo.
- PASS: escala interna Grande visible en Ajustes y Coach; navegación y controles fuera de la zona de gestos. Escala devuelta a Normal al finalizar.
- PASS: Inicio, Atrás y gesto inferior del sistema respondieron; no reapareció el Hoy antiguo.
- PASS: rutina ficticia `QA_ZTE_e21e426fXv` creada/editada y persistente tras relanzamiento en frío.
- PASS: ficha `Peso muerto con barra` abrió con imagen/video propio y pasos.
- PASS: Biblioteca mostró cuatro controles locales con límite inferior y=1536; borrador ficticio `QA_BIB_e21e426f` se guardó y reapareció al reabrir. No se publicó ni exportó.
- PASS (solo variante dev): Atlas 3D se mostró y el control de rotación cambió la pose. No se atribuye a la variante de tienda.
- DIFERENCIA DE REQUISITO: no apareció una barra global «5 accesos + Más» con seis nombres visibles. La candidata monta navegación local por área; Coach mostró `Inicio / Planes / Retos / Coach`, y Entrenamiento mantiene sus destinos propios.
- NO OBSERVADO FÍSICAMENTE: «Imagen en revisión». La ruta representativa `flexion-en-el-piso` resolvió a un video disponible, por lo que el fallback no se montó. La cuarentena de ocho slots sí está presente estáticamente en `src/lib/exerciseStillSafety.ts`, pero eso no equivale a validar el marcador en el dispositivo.
- NO EJECUTADO: invitado puro (habría requerido abandonar/borrar el perfil ficticio existente), aislamiento entre dos cuentas, TalkBack, iOS, pagos/backend reales, publicación PDF, modo oscuro de esta revisión exacta.

## Evidencia principal

- `routine-cold-persist.png` — SHA-256 `5AE207B35B4DC35FC683ED7D45C546F91686CFCC3C5D4E19F30F006490DE00E1`
- `exercise-detail.png` — SHA-256 `B78B0FF8894D5AB8A06334C32F471C77CA4E02838D7E2085BA341D16FB8B16E0`
- `library.png` — SHA-256 `1DF64EB9777ADB6261D71004F8D88D657B7D4D199366CBDFECBE9A514FA41D00`
- `library-draft-reopen.png` — SHA-256 `86BD1FB2B1073FDBF8B2292861C703D672367BCA52D2EAB1CF4F3ABA7CD103E6`
- `atlas-preview.png` — SHA-256 `2EC84935F1EC70ACA53418E9D5DEC4A12AA93FA9F1CB5FC927DB53BF9D5F5EDF`
- `atlas-preview-rotated.png` — SHA-256 `29138D218FD49728E162C1A49E8AB71468D0CECE1A71EED790AE5B974757302F`
- `final-home.png` — SHA-256 `45DED29366891DF43E7B0DB92F7232E818A7EE025151CCC2C424365BEBA61CAB`

Los XML de UI correspondientes están en este mismo directorio. No contienen datos personales.

## Estado al cierre

- App `.dev` quedó visible en Inicio, con perfil ficticio `Q`; no se borró ni alteró ningún dato ajeno.
- Escala interna restaurada a Normal.
- Metro PID 22708 y relay PID 32128, ambos exclusivos de QA, fueron detenidos; puertos 18321/18322 quedaron sin escucha.
- `tsconfig.json` fue restaurado al objeto exacto de HEAD `0286284d2bdb1362a722e24cf430bcb55ef4dc4d`; el checkout quedó limpio.
- No se tocó OUKITEL, el paquete normal, Cloud, pagos, publicación ni multimedia de Claude.
