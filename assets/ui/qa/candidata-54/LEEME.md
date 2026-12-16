# Candidata 54 (6425b9f6) · rama `claude/correcciones-c51`

Base: candidata 51 (`c532683c`). Incluye la 53 (`13d5494b`) más un cambio **NATIVO (Kotlin)**: hay que compilar un APK, una actualización JS no basta.

Bundles:
- `candidata-54-6425b9f6.bundle`, SHA-256 `f46d9cdfc8b752be40c8b87af2a28a097c46c7b4f358c4575c2a1745208b9546`. Incremental sobre c51 (pide `c532683c`). Aplicar: `git fetch candidata-54-6425b9f6.bundle claude/correcciones-c51:cand54`.
- `candidata-54-completa-desde-c46-6425b9f6.bundle`, SHA-256 `c4a72bdf385e4b0e3e6acf97b666af9075c2bf24ae3aecfbd52a871751dc9b4e`. Solo pide `e984e116` (c46).

Novedad sobre la 53 (`6425b9f6`): visor de fotos de progreso con foco de TECLADO real en Android. Dot probó la 53 y falló (4/4): al abrir no había control con foco de teclado y Tab salía a Atrás e Inicio; al cerrar no volvía a la miniatura. Causa: en RN 0.86.3 `focus()` de View no actúa (la bandera `enableImperativeFocus` está apagada) y `setAccessibilityFocus` solo mueve el cursor de TalkBack. Arreglo: función nativa `requestKeyboardFocus(tag)` en `modules/secure-screen` (`SecureScreenModule.kt`, sin compilar todavía), envoltorio `src/lib/keyboardFocus.ts`; sin Modal (se mantiene FLAG_SECURE); no se toca la barra «5 + Más».
Verificado: tsc 0; jest 443 suites, 4808 OK, 7 omitidas; verify:store OK; verify:qa-config OK. El código Kotlin NO está compilado: Dot lo compila en su equipo (Gradle) y es la primera prueba.
NO probado en teléfono. Límite conocido posible: Atrás (cabecera) e Inicio (barra inferior) siguen siendo alcanzables si el foco de teclado se pierde.
