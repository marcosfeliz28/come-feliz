# Prueba en Android real (Encargo 4), 28 nov 2026

**Equipo:** Oukitel C1, Android 15 (API 35), 4 GB de RAM, 576 x 1280 (densidad 234), letra del sistema 1.1.
**Versión:** 3c9a0acd, compilación de desarrollo (arm64) con applicationIdSuffix `.dev` puesto solo en `android/` (no se sube), instalada junto al Come Feliz que ya tenía el teléfono, que no se tocó. Metro por USB (`adb reverse`).

## Fallos
| # | Pantalla | Condición | Captura | Gravedad | Estado |
|---|---|---|---|---|---|
| 1 | Detalle de ejercicio (Entrenar) | Reducir movimiento: la imagen se sale de la tarjeta, solo se ve la cabeza | 03 (antes), 04 (después) | Alta | Arreglado en `claude/pc-arreglo-imagenes` (d2e299b9) |
| 2 | Botones salmón (`EdButton`, editorial.tsx `transform: ... : undefined`) | Al soltar el botón: pantalla roja «Cannot read property 'forEach' of null» | 02 | Media: la validación que falla solo corre en desarrollo | Sin arreglar |
| 3 | Registro (onboarding) | Al desplazar, el texto pasa por detrás de la barra de estado | 01 | Media | Sin arreglar |
| 4 | Biblioteca de ejercicios | 609 ejercicios con dibujo simple; Marcos pide imágenes realistas como las de Entrenar | claro-ejercicios | Contenido | Ver `docs/ENCARGO_CHATGPT_IMAGENES_EJERCICIOS.md` |

## Lo que funcionó
- Compila e instala; arranca y carga Hoy, Registrar, Añadir comida, Progreso, Ajustes, Coach, Planes, Suplementos, espirulina, Biblioteca y rutinas en claro y oscuro.
- Negritas, sombras y fotos se ven. El video de Flexiones se reproduce.

- Con letra 1.3: Hoy, Registrar, Añadir comida, Progreso, Ajustes, Coach y Planes sin texto cortado ni encimado en la primera pantalla (no se revisó más abajo).

## Sin probar (no darlo por bueno)
Letra por encima de 1.3 (Android 15 permite más), botón Atrás nativo, registrar comidas/agua/peso, Espalda > Dorsales (7 fotos), tiempos de arranque medidos, cierres con logcat.

## Auditoría de mi propio trabajo (Claude PC)
- La primera pasada de capturas iba una pantalla atrasada (esperaba poco); la repetí con más espera. Algunas capturas oscuras pueden mostrar la pantalla anterior o posiciones de desplazamiento heredadas.
- Apagué las animaciones para esquivar el fallo 2. Eso activó «reducir movimiento», así que el fallo 1 apareció en esa condición; primero lo describí como un video desbordado, pero es la imagen fija.
- Escribí en el registro mientras Marcos tocaba el teléfono.
- Ajustes del teléfono devueltos: tema claro, animaciones 0.5, letra 1.1.
