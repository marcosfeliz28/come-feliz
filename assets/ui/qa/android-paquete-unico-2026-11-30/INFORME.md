# Encargo 19: paquete único en el teléfono (30-nov-2026)

Commit probado: `3367e4e1`. App de prueba `com.marcosfeliz.comefeliz.dev` con servidor de desarrollo (sin recompilar). La app de tienda no se tocó.

## Hallazgo principal: el logo C da un error en Android

Al mostrar la animación sale el aviso rojo **«Interpolation property 'easing' is not supported by native animated module»**.

- Origen: `src/components/LogoCEntrance.tsx`, función `range()`, que pasa `easing` a `t.interpolate()` mientras la animación usa `useNativeDriver: true`.
- Efecto: no se cierra la app y el logo sí se anima, pero **la curva `cubic-bezier(.2,.8,.2,1)` del guion se ignora en el teléfono**. En la versión de tienda el aviso no se ve (React Native solo lo valida en desarrollo).
- No se vio en web porque allí no hay controlador nativo.
- Arreglo posible (no aplicado): `useNativeDriver: false` en esta animación de 560 ms, o meter la curva como puntos en `inputRange`/`outputRange`.
- El aviso se queda abajo y tapa el borde inferior en varias capturas.

## Resultado por punto

| Punto | Resultado |
|---|---|
| 1. Bienvenida, logo C | **Se anima** (hoja 02: la C y la F entran por fundido). Con «Reducir movimiento» **de la app** en Activado no se vio ningún cuadro intermedio y no salió el aviso. El ajuste **del teléfono no se probó**. |
| 2. Onboarding | Las 3 tarjetas de objetivo y las 2 de modo salen con su foto, en claro y oscuro (hoja 01). |
| 3. Registrar | Arma tu plato, Copiar de otro día, Crear alimento, Crear receta y Buscar con foto. «zzqxwv» muestra «Sin resultados» con la lupa sobre el plato. Cajón de Recientes vacío correcto (hoja 03). |
| 4. Progreso y Ajustes | «Tu mes», Semáforo, Diagnóstico y Diagnóstico técnico con foto (hoja 04). |
| 6. Central de Marcos | **Arreglado**: el aviso de cifrado sale dentro del chat y el PDF de prueba (402 B) muestra «1 KB» (hoja 05). |

Registro de fallos de Android: 0 entradas de la app.

## Para revisar (no se cambió nada)

1. **Pequeño:** las fotos de los botones de Registrar (Copiar de otro día, Crear alimento, Crear receta) miden 36 dp y el detalle casi no se distingue. La lupa del campo de búsqueda también es pequeña.
2. **Poco contraste en oscuro:** el cuaderno verde de «Crear alimento», el aparato de «Diagnóstico técnico» y el semáforo (además estrecho) se confunden con el fondo.
3. **Pálido en claro:** el libro de «Crear receta» sobre el botón crema.
4. **Fondo:** no vi ningún objeto nuevo con fondo cuadrado. La lupa de «Sin resultados» va sobre un plato redondo, que es parte del dibujo.
5. **Cortado:** en la pestaña Registrar, la cola de la «g» de «Registrar comida» sale recortada (claro y oscuro). No parece venir de este paquete.
6. **Diferencia entre temas:** en oscuro la pestaña Registrar no tiene la tarjeta «Buscar alimento» con la lupa nueva, y Ajustes no tiene la fila corta «Diagnóstico» (solo «Diagnóstico técnico»). Son diseños distintos por tema.
7. **Central:** el aviso de cifrado queda pegado al borde izquierdo del chat, sin margen.

## Cómo se hizo

- Bienvenida, onboarding y Recientes vacío: **vistas previas temporales** en `src/app/guide.tsx` (restaurado). La bienvenida usa `PlansWelcome` y el objetivo usa `GoalFields` reales. El logo grande y las tarjetas de modo son una copia del código de `onboarding.tsx`. No se recorrió el onboarding real y no se tocó el perfil.
- La animación se comprobó con ráfagas de capturas (unas 2 o 3 por segundo), no con vídeo. No se midió la duración ni la curva.
- Central: arnés con **servidor simulado** y red bloqueada (`C:\Users\marco\cf-noche\central-harness`). Los 6 únicos bloqueos del registro son la autoprueba. `tsc` y `build` OK. Electron cerrado al terminar. Sin peticiones a producción.
- Al empezar el recorrido oscuro, dos de mis recorridos se solaparon unos segundos. En las ráfagas usadas no se ve efecto.
- Ajustes al terminar: Apariencia «Oscuro», Reducir movimiento «Desactivado» (como estaba), `stay_on_while_plugged_in` en 0. No vi que la pantalla cambiara sola.

## Qué NO se comprobó

- «Reducir movimiento» del sistema del teléfono y TalkBack.
- La fila «Mi plan» del Coach (foto de plan PDF): no aparece porque el chat está apagado en esta build.
- Letra grande o muy grande.
- El logo en la build de tienda o `preview`.
- Central: servidor real, PDF grandes o de varias partes, y el paquete instalable.
- Las pruebas de jest de la app.
