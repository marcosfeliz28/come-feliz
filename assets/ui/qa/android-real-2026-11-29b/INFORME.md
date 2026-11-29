# Encargo 6 · Tercera vuelta en Android real (29 nov 2026)

- **SHA probado:** `f818576c4a7c247ee7c8e2172f8481cf651a54b0`
- **Teléfono:** Oukitel C1, Android 15, 576×1280, densidad 234.
- **Compilación:** `npm ci` y `gradlew app:assembleDebug` (arm64) con sufijo `.dev`; `adb install -r`. No usé `expo run:android` para no abrir la app de tienda.
- **Letra:** 1.1 y 2.0. **Temas:** claro y oscuro (con Ajustes → Apariencia; el teléfono siguió en claro).

## Funciona

| Punto | Resultado |
|---|---|
| Añadir comida, 11 iconos | Se ven los 11 y nítidos (4 PNG y 7 glifos); ninguna palabra partida a 1.1 ni 2.0 |
| Hoy «Tu día» | Con datos, vacío y «Sin números» correctos |
| +250 ml a 2.0 | Ya no tapa la escala, claro y oscuro |
| Coach → Mensajes | Abre «Chat no disponible»; «Volver a Servicios» y Atrás responden |
| Entrenar → Espalda | 10 filas con foto; las 10 abren su ejercicio y Atrás vuelve a la lista |
| Apariencia Oscuro | Cambia la app con el teléfono en claro |
| Reducir movimiento Activado | El ejercicio muestra la imagen fija, sin reproductor |
| Barra inferior a 2.0 | Hay aire entre «Progreso» y «Registrar» |
| Atrás apilado | Ficha de alimento, ejercicio y suplemento vuelven bien |
| Cierres | `logcat -b crash` vacío |

## Para revisar

1. **Marca cortada en Hoy oscuro:** justo después de cambiar Apariencia a Oscuro salió «COME», sin «FELIZ» (`marca-cortada-oscuro.png`). Tras reiniciar la app salió completa (`marca-oscuro-11.png`). Hipótesis sin comprobar: Android no vuelve a medir el texto con `textTransform: 'uppercase'` en `EdBrand`.
2. **«Volver a Servicios»** lleva a «Planes» (Básico, Plus, Coach), pero «Ver servicios» del Coach lleva a «Retos y planes». El código lo hace a propósito; el nombre confunde.
3. **Hoy a 2.0 claro:** «Tu día, a tu ritmo.» queda encima de la foto de cabecera.
4. En una lista de Espalda un desplazamiento abrió un ejercicio sin tocarlo (una vez; puede ser la lentitud del teléfono o un toque real).

## No probado
Cámara, escáner, voz, foto con IA; letra 2.0 en Ajustes.

## Nota
Los cambios de `claude/pc-imagenes-calidad` (foto del tenis, 3D en Registrar, fechas de la gráfica) no están en esta rama.

En la app de prueba quedaron datos de ejemplo (un arroz con pollo hoy). Ajustes del teléfono y de la app, como estaban.
