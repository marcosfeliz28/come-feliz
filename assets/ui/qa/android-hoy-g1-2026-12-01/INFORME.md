# Encargo 24: Hoy G1 y foto de bienvenida en Android

Probado en el teléfono, solo la app de prueba (`com.marcosfeliz.comefeliz.dev`), con la punta `f2ff36dc`, sin recompilar. Claro y oscuro, letra «Normal» y «Muy grande». Ancho aproximado: 394 dp.

## Problemas vistos

1. **La foto del plato no cubre toda la cabecera.** Termina a unos dos tercios y debajo queda una franja verde lisa, con borde recto, detrás del selector de día. Pasa en los dos temas y los dos tamaños. En la referencia (`hoy-g1-comparacion-2026-12-01/despues-390-claro.png`) la foto llega hasta el final. Sospecha sin probar: `height: '100%'` de la imagen absoluta dentro de un contenedor con `minHeight` y relleno (`HoyG1Top`, `src/components/hoyG1.tsx`).
2. **Con «Muy grande», «Come Feliz» y el selector de día no crecen** (tamaños fijos en `hoyG1.tsx`); el resto de la pantalla sí.
3. **Con «Muy grande», los macros quedan fuera de la primera pantalla:** se ven el anillo, la meta y lo que queda; hay que deslizar. No se corta nada.
4. En un día pasado, la tarjeta de micronutrientes dice «Fibra, azúcares y sodio **de hoy**».
5. Menor: la foto no pasa por detrás de la barra de estado (queda una franja del color de la página encima). En días pasados la fecha se repite en el selector, bajo la tarjeta y en el detalle.

## Lo que está bien

- «Ver detalle del día» baja a «Tu día en detalle» en las 4 combinaciones, con día vacío y con datos. El título queda justo bajo la barra de estado.
- Anillo de calorías y macros correctos con datos (29 de noviembre, 480 kcal). Hoy está vacío y muestra «Sin registros», sin barras de macros.
- Agua, Movimiento y las comidas siguen debajo. No vi texto cortado.
- Bienvenida: la foto de la caminata sale de cuerpo entero, con los pies, en las 4 combinaciones.

## Hojas

- `hoy-claro-normal.jpg`, `hoy-oscuro-normal.jpg`, `hoy-claro-muygrande.jpg`, `hoy-oscuro-muygrande.jpg` (arriba, tras tocar el botón, y recorrido completo)
- `con-datos.jpg`
- `bienvenida.jpg`

El botón gris redondo de arriba a la derecha es el de herramientas de la app de desarrollo. Tapa parte del botón de Ajustes de la cabecera; en la app de tienda no existe.

## Lo que no comprobé

- La bienvenida real: usé una vista previa temporal en `src/app/guide.tsx`, ya restaurada. En oscuro, los iconos de la barra de estado se ven muy tenues en esa vista previa; no sé si pasa en la bienvenida real.
- Pantallas de 320 dp, tableta, inglés, «Sin números», «Grande», TalkBack y la app de tienda.
- No pulsé la campana, el botón de Ajustes de la cabecera ni el lápiz de la meta (las flechas de día sí funcionan).
- **El encargo 23 (Central de Marcos) no se hizo: sigue pendiente del permiso del dueño.** No descargué nada.

No borré ni añadí datos. La app queda en Oscuro y letra «Normal», y `stay_on_while_plugged_in` en 0.
