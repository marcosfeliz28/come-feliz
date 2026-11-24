# Resumen para que ChatGPT audite el trabajo de Claude (24 de noviembre de 2026)

**Para el dueño:** pega primero el **bloque 0** del instructivo (`INSTRUCTIVO_CHATGPT_2026-11-24.md`), después el
**bloque F**, y después todo este documento. Tráeme su informe y yo lo reviso punto por punto.

## Contexto

Come Feliz es una app (Expo / React Native) con tres áreas: **contar calorías**, **ejercicio** y **dietas con
planes** del coach Marcos Feliz. Tiene un servidor en Cloudflare y un programa de escritorio para Marcos («Central de
Marcos»). Nada está publicado en las tiendas. El chat con el coach y la venta de planes están **apagados** con
interruptores hasta que el dueño los encienda. Hoy Claude trabajó para completar las tres áreas antes de publicar.

## Qué se hizo hoy

### Ejercicio (gratis)
- **«Entrenar»**: se elige el músculo tocando una silueta (frente y espalda) o con botones; buscador por nombre y
  equipo. **Las formas de la silueta son provisionales** hasta los dibujos del paquete B.
- Ficha del ejercicio: pasos, errores comunes, versión más fácil y más difícil.
- **Registro por serie**: peso y repeticiones (o tiempo en plancha, saltos y caminata), «la vez pasada» y aviso de
  **récord personal**. «Mis récords» con el 1RM **estimado** (fórmula de Epley, dicho como estimado).
- Biblioteca **propia** de ejercicios (la de RepDB no puede ir a la tienda por su licencia): hoy 8 ejercicios; acepta
  la del paquete C, validada antes de usarla.
- Los datos de las series se guardan solo en el teléfono y entran en la copia de seguridad.

### Dietas con planes (de pago, apagado)
- **Plan personalizado de punta a punta**: el cliente compra (4, 8, 12 o 16 semanas) → llena un **formulario de
  salud** (una pregunta por pantalla, preguntas **provisionales** hasta las aprobadas por Marcos, con la frase
  «Marcos es coach de entrenamiento, no médico ni nutricionista») → va **cifrado de extremo a extremo** (el servidor
  no puede leerlo) → Marcos lo ve en la Central, en «Planes por hacer» → escribe el plan (días con comidas y rutina
  juntas) → «Entregar» o «No viable» (el reembolso lo hace la tienda) → el cliente lo ve en «Mi plan» y puede anotar
  sus series desde ahí.
- **Chat en la app**: audios de hasta 110 segundos, cifrados; avisos «Marcos te respondió» **solo si la persona los
  enciende** (el aviso no muestra el mensaje). El permiso de micrófono solo entra en la app cuando se compila con el
  chat encendido.
- Reglas del servidor: no se puede «entregar» sin haber enviado el plan; no se puede subir un plan a una compra
  borrada; borrar los datos del plan borra también el formulario y el plan entregado.

### Contar calorías
- **Grasa corporal estimada** con las medidas (fórmula de la Marina de EE. UU.), con «no es un diagnóstico».
- **¿Cada cuánto quieres pesarte?** (cada día, semanal o nunca).
- **«Tu mes»**: días anotados, racha, agua, logros sin báscula, hábitos y, si no ocultó los números, el promedio de
  calorías. Sin peso ni comparaciones con otros.
- **«Qué sale de tu teléfono»**: pantalla con lo que se queda y lo que sale.

### Documentos
- Diseño del plan personalizado (`FASE_C_PLAN_PERSONALIZADO.md`), rutas del servidor (`API.md`), política de privacidad
  ampliada (`PRIVACIDAD.md`: chat, revisión semanal, formulario de salud y plan, cifrados), pasos para encender el chat
  (`PUBLICAR.md`).

## Cómo se comprobó
- Pruebas automáticas: **726 de la app** y **765 del servidor**, todas pasan. Tipos y estilo sin errores.
- Cada tanda la revisó un agente evaluador (otro modelo de Claude) y se corrigieron sus hallazgos: por ejemplo, el
  permiso de micrófono iba siempre en la app, se podía vender un plan sin chat, y entregar un plan contaba uno
  retirado.
- En la versión web de la app: «Entrenar», elegir glúteos, anotar dos series y ver «¡Récord personal!»; «Tu mes»,
  privacidad, medidas y ajustes.
- El servidor está desplegado con estos cambios, **apagados**.

## Lo que NO se ha probado
- Nada en un teléfono Android ni iPhone (ni con lector de pantalla).
- La Central en Windows real.
- Compras reales o de prueba en las tiendas.
- Grabación y reproducción de audio, permisos y avisos.

## Lo que queda pendiente
- **Dueño o Marcos (esta noche):** aprobar lo que entregue ChatGPT (fotos, silueta, biblioteca, textos, diseños),
  preguntas definitivas del formulario, revisar los videos, permiso escrito del personaje femenino, llaves y cuentas
  (Expo, Anthropic, Apple, Google), y crear la llave de la Central.
- **Claude:** integrar lo que entregue ChatGPT; verificar la base nutricional dentro de la app; la revisión de
  seguridad final; comprobar en la primera compilación si Apple acepta el módulo de audio sin declarar el micrófono.

## Preguntas concretas para el auditor
1. ¿El recorrido de compra del plan y su formulario es claro para un cliente dominicano?
2. ¿Algún texto puede leerse como consejo médico o promesa de resultados?
3. ¿Falta algo en la política de privacidad respecto a los datos de salud del formulario?
4. ¿Hay riesgo de que Apple o Google rechacen la app por algo de esta lista?
