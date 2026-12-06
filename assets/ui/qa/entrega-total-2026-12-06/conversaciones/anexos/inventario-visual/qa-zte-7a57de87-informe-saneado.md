# QA físico ZTE — correctivo de navegación global 7a57de87

Fecha: 2026-12-02

## Procedencia inequívoca

- Checkout fuente: `[ruta local omitida]\cf-fase2-global-nav`
- HEAD: `7a57de87523e1c5b1d46a7416a15702c323db7dc`
- árbol: `005b7bb29a8112338ee41602f50190318490f37f`
- base declarada: `e21e426f36118acbcc221c815eb047c64a6efc4a`
- Dispositivo: ZTE Z2473 `[serie omitida]`
- Paquete: `com.marcosfeliz.comefeliz.dev`, versión 1.0.0
- Runner: `[ruta local omitida]\cf-zte-global-nav-7a57`, con `node_modules` físico. El lockfile coincide con el checkout: `FBC9B5CAC046FB8CF840B68AC2D9002B8FFED2D9C62E6E4A79A45F20A07417AD`.
- Manifiesto SHA-256: `3D7AEF7C0FE23E1F9A8B36BFD2A9F18E5DF57363AA543C9AC13CB28FB2EEF00F`
- Bundle SHA-256: `F2FA3BDE7CC1B2FDBDA0297C46BF9A942A38090EA6FFE578A42ADA8F8ACAC6DE`
- Source map SHA-256: `23C951F0E65AD6C6DD29DF565514A25773E7F819A7A364BCCA2A7D391F0A18F7`
- El mapa contiene 5,076 fuentes y apunta a `[ruta local omitida]\cf-zte-global-nav-7a57`; el bundle contiene `GlobalBottomNav`, las rutas nuevas y los seis rótulos.

## Matriz resumida

- PASS — Inicio único: no apareció Hoy ni formulario obligatorio.
- PASS — Barra Normal: `Macros / Ejercicios / Añadir / Planes / Coach / Más` visibles completos, en una línea y bajo su icono. Las celdas físicas miden 75 dp de alto; el tamaño mínimo del rótulo está fijado en 16 dp.
- PASS — Más: abrió menú con Progreso y Ajustes; ambas rutas abrieron y Más quedó seleccionado cuando correspondía.
- PASS — Grande: Más permaneció fijo en x=624..720 px. La zona de cinco destinos desplazó horizontalmente; después del desplazamiento Coach quedó completo y alcanzable, sin truncamiento del destino final.
- PASS — Escala Normal → Grande → Normal: la ruta no volvió al Hoy legado; Normal fue restaurada al final.
- PASS — Macros directo: abrió Macros Simple y la barra global desapareció dentro del área (`Destinos principales` ausente).
- PASS — Rutinas: `QA_ZTE_e21e426fXv` siguió guardada. Su navegación local mostró Ejercicios y Mis rutinas, sin destinos globales.
- PASS — Coach: barra local `Inicio / Planes / Retos / Coach`, diferente de la global.
- PASS — Biblioteca: barra local `Biblioteca / Suplementos / Libro / Mi acceso`; `QA_BIB_e21e426f` siguió guardado.
- PASS — Planes: vista previa visible y texto explícito de compra no disponible; no se inició ningún cobro.
- PASS — Atrás/Inicio: Atrás hardware desde Planes volvió al Inicio; Inicio desde áreas locales también volvió al Inicio único.
- PASS — Gesto Android: barra termina en y=1536; `mandatorySystemGestures` ocupa y=1536..1600. Un gesto real desde y=1592 abrió el launcher ZTE; la exclusión declarada quedó vacía.
- PASS — Perfil ficticio Q y BD: no se borraron datos ni se cambió de identidad.
- NO EJECUTADO — invitado puro: habría requerido abandonar o borrar el perfil ficticio existente.
- NO EJECUTADO — TalkBack: requería cambiar un ajuste global.
- NO EJECUTADO — pagos reales, backend, iOS, OUKITEL, paquete normal, Cloud o producción.

## Observaciones

- El engranaje gris flotante con descripción `Tools` pertenece al overlay nativo del cliente Expo de desarrollo: vive en una `ComposeView` separada del árbol React Native y no existe una etiqueta `Tools` equivalente en `src`. No se atribuye a la UI de producción.
- En el primer arranque frío, la pantalla permaneció blanca mientras Metro terminaba el bundle limpio. Después cargó Inicio sin `Reintentar`. No hubo fatal de JavaScript; Logcat registró una única soft exception no fatal al recibir foco antes de que React estuviera listo y dos intentos del cliente dev hacia su websocket predeterminado 8081. El bundle efectivo se solicitó y compiló desde el puerto dedicado 18331.

## Evidencia principal

- `gn-home2.png` — barra Normal e Inicio, SHA-256 `6B3085481A4488B7B5B5B7019C658B21748B9D73ED4AB0D289900E43B1167181`
- `gn-more.png` — menú Más, SHA-256 `9E7E995BA37807B5D5CCB37648D8B87ED1265BF527E0A6E8B179AD0FFFD794FF`
- `gn-large.png` — barra Grande antes de desplazar, SHA-256 `E84079BAF719985DD1520F55020F86CAF22CAE0F904BB701CAFB1A5C287B0914`
- `gn-large-scrolled.png` — barra Grande desplazada, SHA-256 `1A36A09C3784FBAAB1333549E97B6D89CFD212B3E33BD9E82901BD2EEE8D26EA`
- `gn-macros-large.png` — Macros sin barra global, SHA-256 `2C08F79B9B83FF1AC5FB280385FD1E1795538379F496816431807AAF787A6648`
- `gn-routines-bottom.png` — rutina persistente y barra local, SHA-256 `BE14D2C7B7DF7BB56FB1F05D1180CFE49A4CFC1BF82FB9BA0AEBFDD928B7BCA5`
- `gn-coach.png` — barra local Coach, SHA-256 `4257926418BDB73C953D2CAD16DFDB26E16FB8BE228E72DA83A879682FC7888A`
- `gn-library-draft.png` — borrador persistente, SHA-256 `461A960912F52C805F934DD7318D10227C6A545E2F059BE0672DCCEC2AB4CDC2`
- `gn-system-gesture.png` — launcher tras gesto inferior, SHA-256 `AE5BFE321593097E7BB70FA31E485B39E389E931B84A7468DFB990354D191398`
- `gn-final.png` — Inicio final en Normal, SHA-256 `43A4B0ED177C4BE4964E665645C183A943832275DD9D228A5E483A38FCDFF661`

Los XML de UI, logs filtrados y `gesture-insets.txt` están en este directorio.

## Estado al cierre

- ZTE quedó en Inicio de la `.dev`, escala interna Normal, perfil Q intacto.
- Metro PID 37156 y relay PID 17928 fueron detenidos; reverse 18331 retirado; puertos 18331/18332 libres.
- `tsconfig.json` del runner fue restaurado byte por byte al fuente (`D9BCEBAC5E3B2E9E81582815E1AAB98F9CEFEA5EE3FED38B8A874CAE9D338ECF`).
- El checkout fuente continúa limpio en HEAD/árbol declarados.

