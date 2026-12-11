# Lecciones aprendidas (cada agente la lee al empezar)
Formato: qué pasó → regla → cómo se comprueba. Se añade una línea por hallazgo.

## Fotos y medios
- Fotos con manos mal dibujadas, apoyos que no se ven o un segundo modelo (mujer, barba, short naranja) → **un solo hombre fijo** (camiseta verde, short azul marino, zapatos claros), fondo claro, 3:4, sin logos; revisar manos y apoyos a tamaño completo → hoja de contacto + nota A/B/C por par.
- Integrar sin tener la ficha → **foto y ficha ES/EN van juntas** con el mismo id → prueba que cada foto nueva tenga ficha.
- Una foto «de IA» no es prueba de técnica correcta → la ficha pide revisión del dueño; sin afirmaciones médicas.
- Higgsfield no respeta bien una máscara → dar imagen base + imagen guía con la zona en magenta y **mezclar con el original** usando la máscara local; cotizar siempre antes y con las referencias exactas.
- Cada gasto de créditos queda anotado con trabajo, precio y saldo.

## Código y pruebas
- Un arreglo de letra grande no se verifica con pruebas de código sola → el teléfono real (ZTE y C57 S) manda; probar con escala 1,3 y 2,0 del sistema.
- Etiquetas que se encogen hasta ser ilegibles → mínimo legible y dos líneas, nunca partir una palabra.
- Enlaces profundos que pierden la selección → toda zona/pantalla accesible por enlace debe comportarse como al tocar.
- Cada defecto deja una prueba (que falle antes y pase después).
- Los mocks de expo-router necesitan `router.canGoBack`, `dismissTo` y `Stack: { Screen: () => null }`.

## Evidencia y reporte
- «Leído en el código» no es «probado en el teléfono». Medir de nuevo antes de afirmar (ejemplo: el arranque del OUKITEL tenía 9 de 10 tiempos válidos, no 10).
- Contar bien: 87 vs 83 alimentos, 9 de 10 mediciones → cruzar ids y mostrar la cuenta.
- No mostrar rutas personales (`C:\Users\...`) en archivos subidos.
- Reportes al dueño: solo lo tangible y lo que necesita de él.

## Gastos y permisos
- La herramienta de Cloudflare bloquea todo gasto (dominios, planes): lo compra el dueño en el panel. No buscar rodeos.
- Un recordatorio que se renueva solo necesita el permiso del dueño; el de cada hora ya está aprobado.
- Plan del servidor: Time Travel guarda 7 días (gratis) o 30 (pago); confirmar el plan.
