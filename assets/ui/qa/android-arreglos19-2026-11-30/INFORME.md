# Encargo 20: comprobar los arreglos del encargo 19 (30-nov-2026)

Commit probado: `cf639a2c`. App de prueba `com.marcosfeliz.comefeliz.dev` con servidor de desarrollo (`--clear`, sin recompilar ni instalar). La app de tienda no se tocó. Hoja: `01-arreglos-19.jpg`.

## Resultado

| Punto | Resultado |
|---|---|
| 1. Aviso de `easing` | **Arreglado.** No sale en pantalla, ni en `adb logcat` (0), ni en el registro de Metro de esta sesión (los 16 anteriores son de las 13:15 a 13:32, encargo 19). |
| 1. Curva del logo | La F entra de forma gradual en cuadros sacados de un video del teléfono, sin saltos visibles. La entrada de la C queda casi tapada por el cambio de pantalla. No se midió la curva ni la duración. |
| 2. Fotos de Registrar | **Arreglado**: se ven más grandes (44 dp) en oscuro y claro. |
| 2. La «g» de «Registrar comida» | **NO arreglado**: la cola sigue cortada igual que antes, en oscuro y claro. |
| 3. Central de Marcos | **Arreglado**: el aviso de cifrado tiene margen izquierdo y queda alineado con el nombre. |
| 4. «Reducir movimiento» del sistema | **No se probó** (no se cambian ajustes del teléfono). |

Fallos de la app en el registro de Android: 0.

## Por qué la «g» sigue cortada

En `src/components/editorial.tsx` (`EdTitle`) el estilo es `[{ color, paddingBottom: 3 }, base, narrow]`. `base = edType('screenTitle')` ya trae su propio `paddingBottom` (16 % del tamaño) y va después, así que **el `paddingBottom: 3` nuevo nunca se aplica**.

Además el relleno probablemente no baste: `screenTitle` tiene línea 49 para letra 51, y la cola se corta aunque ya había relleno. Arreglo sugerido (no aplicado ni probado): en Android, `lineHeight` mayor que la letra (por ejemplo 1,2 veces) y compensar con margen negativo.

## Visto de paso (no se cambió nada)

- En claro, en la pestaña Registrar el botón de ajustes tapa el final de «comida». Ya pasaba en el encargo 19.
- Metro avisa `".5" is not a valid number or percentage string` (y `".48"`). Aparece desde las 07:06, antes de estos arreglos.

## Cómo se hizo y qué pasó

- Bienvenida y logo: vista previa temporal en `src/app/guide.tsx` (restaurado, igual que `tsconfig.json`).
- Video con `screenrecord` (borrado del teléfono) y cuadros extraídos en la PC.
- A mitad del arranque **`adb` dejó de responder** en la PC; se cerró y se volvió a abrir el servidor de `adb`. El teléfono seguía con la app de prueba delante (pestaña Planes) y dos capturas seguidas no mostraron cambios. Luego no vi que la pantalla cambiara sola.
- En la bienvenida `uiautomator` no pudo leer la pantalla («could not get idle state»): ahí el aviso se comprobó con capturas, logcat y Metro.
- Central: `build` y `tsc` OK, arnés con **servidor simulado** y red bloqueada (autoprueba antes de crear llaves). Electron cerrado. Sin peticiones a producción.
- Al terminar: Apariencia «Oscuro», `stay_on_while_plugged_in` en 0.

## Qué NO se comprobó

- «Reducir movimiento» (del sistema ni de la app), TalkBack y letra grande.
- Logo en build de tienda o `preview`.
- Central: servidor real y paquete instalable. Pruebas de jest.
