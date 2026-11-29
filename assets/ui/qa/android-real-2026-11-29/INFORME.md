# Segunda vuelta en Android real (Encargo 5), 28-29 nov 2026

Oukitel C1, Android 15. Código 269aa516 sobre el mismo APK de desarrollo (no cambió nada nativo), servido por Metro por USB; no se recompiló.

## Los 3 arreglos
| Arreglo | Resultado | Captura |
|---|---|---|
| Imagen fija con reducir movimiento | Funciona | arreglo1-imagen-reducir-movimiento.png |
| Pantalla roja de EdButton | No apareció al usar +250 ml y Ver ejercicios (no se probaron todos los botones) | |
| Texto bajo la barra de estado | Funciona en Planes y Dorsales; en Suplementos no llegó a desplazarse | arreglo3-planes-barra.png |

## Probado y funciona
- Agua +250 ml, buscar y agregar «Arroz con pollo» (480 kcal, aparece en Hoy), registrar peso 199 lb (recalcula metas).
- Entrenar por zonas, atlas 3D de espalda, Dorsales con sus 7 fotos.
- Atrás nativo desde las pestañas Registrar, Coach, Ajustes y Progreso vuelve a Hoy.
- Sin cierres: `adb logcat -b crash` vacío.

## Fallos y cosas a revisar
| # | Dónde | Qué pasa | Gravedad | Captura |
|---|---|---|---|---|
| 1 | Hoy, letra 2.0 | El botón +250 ml tapa los números de la escala del agua | Media | letra2-hoy-boton-encima.jpg |
| 2 | Añadir comida, letra 2.0 | «Escanear» se parte en «Escane / ar» | Media | letra2-escanear-partido.png |
| 3 | Dorsales, letra 1.1 | «mancuernas» se parte a mitad de palabra en la tarjeta pequeña | Media | dorsales-3-palabra-partida.png |
| 4 | Dorsales | Apertura posterior (mancuernas y máquina) y Rodar barra siguen con dibujo; ChatGPT anota tres miniaturas aprobadas por Marcos para esos (CIERRE-TRES-FALTANTES) sin integrar | Contenido | dorsales-3-palabra-partida.png |
| 5 | Barra inferior, letra 2.0 | «Progreso» y «Registrar» quedan casi pegados | Baja | letra2-hoy-boton-encima.jpg |
| 6 | Metas | Proteína 271 g con 2,530 kcal y 199 lb: parece muy alta. No revisé la fórmula | Revisar | |

## Sin probar
Tiempo de arranque (en desarrollo no es representativo), Atrás desde pantallas apiladas, Suplementos al desplazar, cámara, escáner, voz y foto IA.
Ajustes del teléfono devueltos (animaciones 0.5, letra 1.1, pantalla normal). Quedaron datos de ejemplo en la app de prueba.
