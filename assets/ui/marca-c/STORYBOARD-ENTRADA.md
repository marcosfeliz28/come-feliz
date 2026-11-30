# Come Feliz · logo C · guion técnico de entrada (candidato)

**Contrato de identidad.** La marca elegida es la C terracota física que envuelve una F bosque separada; el remate superior de la C tiene **tres púas cortas de tenedor** y el detalle metálico es **latón mate**. Referencia de exportación facilitada por el Estudio: `C-cf-tenedor.png` 1024 × 1024, SHA-256 `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`; prueba a 48 px `C-cf-tenedor-48.png`, SHA-256 `AE7C4D45AB431E0947808D98DBAC9A16B25766893006C063943D15F4D3277C28`. Lámina original de Biblioteca `libfile_fde3_f-4eec1b0e502481918e3eca4849f8a1a6_00021c7591648191a2873caeaff1ea36` (SHA registrado por el Estudio como `41293D19…`; conservar el valor completo en el manifiesto final). No se deducen contornos, transparencias ni coordenadas de píxel de estos nombres. `MARCA-EN-MOVIMIENTO.md` no estaba en el checkout visual consultado el 30-11-2026; este guion queda paramétrico y subordinado a la fuente aprobada.

## Secuencia canónica de entrada en la app

Duración **560 ms** desde el primer cuadro ya montado. Una sola reproducción por entrada real de la experiencia, nunca al cambiar pestaña, volver de segundo plano o actualizar datos. El símbolo completo se mueve como **una pieza rígida**: la C, F, tres púas y latón conservan posición relativa y silueta en todos los cuadros. No usar deformación, partículas, giro 3D, brillo viajero, sonido ni rebote. El material y la luz proceden del arte aprobado; no aplicar un filtro de relieve adicional.

| Tiempo normalizado | Tiempo | Posición vertical | Escala uniforme | Opacidad | Lectura prevista |
| --- | ---: | ---: | ---: | ---: | --- |
| 0 | 0 ms | +4 dp | 0,985 | 0 | El contenedor ya reserva su espacio; no desplaza el resto de la pantalla. |
| 0,18 | 100 ms | +3 dp | 0,988 | 0,75 | Entrada suave; forma C/F ya reconocible, sin máscara que corte las púas. |
| 0,68 | 380 ms | +0,5 dp | 0,998 | 1 | Marca nítida y casi asentada. |
| 1 | 560 ms | 0 dp | 1 | 1 | Cuadro final idéntico a la exportación aprobada. |

Interpolar `translateY` y `scale` con una curva monotónica de desaceleración, por ejemplo cúbica `cubic-bezier(0.22, 1, 0.36, 1)`; opacidad con entrada suave sin sobrepasar 1. Especificar los valores en tiempo transcurrido, no en número de cuadro. No interpolar color, espesor, posición relativa de letras ni número/forma de púas. El valor de +4 dp es desplazamiento del **contenedor del símbolo**, no una medición del arte; no implica recorte de la imagen.

**Cadencia:** objetivo de presentación a 60 fps cuando la plataforma lo mantenga; 30 fps como degradación aceptable. La duración de 560 ms y el cuadro final son idénticos a ambos ritmos. Si se pierde rendimiento, saltar muestras intermedias y terminar en el estado final sin alargar la experiencia. Mantener la animación en transformaciones/opacidad del contenedor, sin recomponer material ni crear fotogramas de video. No bloquear el contenido útil hasta terminar: la pantalla puede responder una vez lista.

## Aplicación por superficie

| Superficie | Tratamiento | Tamaño y límite |
| --- | --- | --- |
| Icono instalado y tienda | **Cuadro final estático** del máster aprobado. Exportar variantes de icono según la plataforma desde la misma fuente; no incrustar fotogramas ni añadir sombras externas. | Revisar 1024 × 1024 y 48 × 48 reales; C, F y tres púas distinguibles. |
| Arranque nativo | Cuadro final estático sobre fondo claro/oscuro aprobado. Después de que la app esté lista, el contenedor de la marca dentro de la app puede ejecutar la secuencia de 560 ms sin fingir un splash animado del sistema. | Igualar centro, escala perceptual y fondo entre splash estático y el símbolo en la app. Durante los primeros 100 ms, conservar bajo la animación una copia estática del cuadro final y retirarla mediante fundido inverso; comprobar que no aparezca doble contorno ni un cuadro vacío. |
| Bienvenida | Una ejecución de la secuencia al mostrar por primera vez la vista; el nombre «Come Feliz», si se presenta, es texto/vector independiente y permanece legible mientras entra el símbolo. | Reservar espacio desde t=0; ningún control táctil se mueve. Probar 320 y 390 px en claro/oscuro. |
| Marca pequeña dentro de la app | Mantener cuadro final estático. Si se desea entrada en un contexto nuevo, permitir **solo** fundido 0→1 de 160 ms, sin escala ni desplazamiento. | A 48 px exactos no interpolar geometría: evitar que desaparezcan la separación C/F o las tres púas. |

## Reducir movimiento y estados

Con `Reduce Motion` activo o preferencia equivalente, mostrar **inmediatamente el cuadro final** (duración 0 ms): mismo tamaño, posición, color y accesibilidad. Si la preferencia cambia durante la entrada, terminar de inmediato en el cuadro final. Si la app pasa a segundo plano, se cancela; al volver se muestra final sin repetición. La animación es puramente decorativa: no retrasa foco, lectura de pantalla, botones o navegación, y no expone pasos visuales como contenido semántico. Una sola etiqueta accesible para la marca cuando funcione como control; si es decorativa, ocultarla del árbol accesible y dejar el nombre visible como texto real.

## Puerta de QA antes de implementación o publicación

1. **Procedencia:** cotejar bytes SHA-256 del máster 1024 y prueba 48; si se obtienen capas editables, verificar que reconstruyen exactamente el cuadro final C/F/púas/latón. Hasta entonces, animar el símbolo completo sin separar letras.
2. **Fotogramas:** revisar t=0, 100, 380 y 560 ms en claro y oscuro; ningún borde, púa o letra se corta, estira o fusiona. Sin halos, brillo plástico, latón especular, cambio de tono o desenfoque por escala.
3. **Tamaño:** examinar 48 px físicos y 1024 px, además de bienvenida a 320/390 con texto ampliado; verificar silueta C, separación F y **tres** púas en el cuadro final. Rechazar si el movimiento se percibe como salto, rebote o carga que bloquea la app.
4. **Rendimiento y accesibilidad:** medir 60 fps donde sea posible y 30 fps en equipo modesto, duración real ≤560 ms con cuadro final estable, sin bucle; probar Reducir movimiento, regreso desde segundo plano, lector de pantalla y navegación durante la entrada en iOS/Android reales. Registrar dispositivo, sistema, build y vídeo de prueba si se implementa.
5. **Tienda:** comparar los iconos estáticos exportados con el cuadro final; sin textos mínimos dentro del glifo, marcas de agua, fondo de color distinto ni versión animada enviada como icono. La revisión de tienda es posterior a la aprobación de los originales.

**Estado:** especificación candidata, no animación implementada ni medio generado. No acredita prueba de app, teléfono o tienda. Sin video, créditos, integración o publicación en este encargo.

