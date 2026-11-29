# Encargo 7 · Cuarta vuelta en Android real (29 nov 2026)

- **SHA probado:** `61f197452204e12db95ce2aa8d1ee9b8d092fbff`
- **Teléfono:** Oukitel C1, Android 15.
- **Compilación:** no recompilé. `package.json`, `app.config` y `plugins` no cambiaron desde la compilación de f818576c; la app de desarrollo toma el código y las imágenes nuevas desde Metro.

| # | Punto | Resultado |
|---|---|---|
| 1 | Marca en Hoy oscuro sin reiniciar | Completa las dos veces que cambié de tema (`h1.png`) |
| 2 | «Volver a Servicios» | Abre «Retos y planes», igual que «Ver servicios» |
| 3 | Hoy 2.0 claro | El subtítulo va aparte; la foto queda debajo y no lo tapa |
| 4 | Lote 1 y relieve | Bien en claro y oscuro, 1.1 y 2.0, salvo el fallo de abajo |
| 5 | Ajustes a 2.0 | Recorrido entero, claro y oscuro: nada cortado ni encimado |
| 6 | Lista de Espalda | 30 desplazamientos: ningún ejercicio se abrió solo |
| 7 | Accesibilidad | Ver abajo |

Sin cierres (`logcat -b crash` vacío).

## Fallo encontrado y arreglado
Registrar, claro, letra 2.0: «Añadir manualmente» se partía en «manu / almente» (lo causó la imagen nueva de la fila).
Arreglo en `claude/pc-arreglo-manual` (e706c323): con letra grande la imagen va encima del texto. Comprobado en el teléfono (`registrar-arreglado-20.png`).

## Accesibilidad
**No activé TalkBack** (es un ajuste del sistema del teléfono). Revisé el árbol de accesibilidad, que es lo que TalkBack lee:
- Hoy, Añadir comida, ficha de alimento, Ajustes y Peso: ningún elemento tocable sin nombre.
- La porción elegida se anuncia (botón de opción marcado); los selectores de Ajustes marcan el elegido.
- La gráfica de peso se describe como «Peso: un punto por cada registro, sin tendencia todavía»; **no dice los valores** (están en «Historial»). Con un solo registro no pude ver la descripción con tendencia.

## Nota
`claude/pc-relieve-resto` (relieve en tarjetas de Registrar, Coach y «Tu próximo paso») todavía no está en la base.
