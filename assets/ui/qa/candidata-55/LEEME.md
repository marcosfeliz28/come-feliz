# Candidata 55 (c59b17eb) · rama `claude/correcciones-c51`

Base: candidata 51 (`c532683c`). Igual que la 54 (`6425b9f6`) más la corrección del error de compilación de Kotlin que Dot reportó: `:secure-screen:compileReleaseKotlin` falló en `SecureScreenModule.kt:33:18` («No type arguments expected for fun AsyncFunction») y `33:52`. Causa: con un parámetro, `AsyncFunction` no lleva argumento de tipo en esta versión de expo-modules-core (el patrón real es `AsyncFunction("nombre") { x: Tipo -> ... }`, como en expo-audio y expo-application). Cambio: `AsyncFunction<Boolean>("requestKeyboardFocus") { viewTag: Int ->` pasa a `AsyncFunction("requestKeyboardFocus") { viewTag: Int ->`. Las firmas `appContext.findView<View>(tag)` y `runOnQueue(Queues.MAIN)` se comprobaron en el código de expo-modules-core instalado.

Bundles:
- `candidata-55-c59b17eb.bundle`, SHA-256 `e64b834b19293f02a969c122872b6e6e6ab661f302493efab6bc252e4fe2b10a`. Incremental sobre c51. Aplicar: `git fetch candidata-55-c59b17eb.bundle claude/correcciones-c51:cand55`.
- `candidata-55-completa-desde-c46-c59b17eb.bundle`, SHA-256 `99be4ccaf364658ea5ae7966731ba19f5f49294b4b0f8b7693d459291d30e320`. Solo pide `e984e116`.

Verificado: tsc 0; jest del visor OK (la suite completa pasó en la 54: 4808 OK; este cambio solo toca el Kotlin). NO compilado en Gradle aquí: Dot lo compila en su equipo y es la primera prueba. Si Gradle vuelve a fallar, Dot pega el error exacto y no lo arregla.
