# Auditoría independiente · Android real · 28 nov 2026

## Evidencia revisada

- Informe: `assets/ui/qa/android-real-2026-11-28/INFORME.md`, blob `0ed1f39a09c45709c918899aa5b61e8133bfd2f2`.
- Arreglo: commit `d2e299b92824de1106426067b6767607de8a0312`.
- Dispositivo reportado: Oukitel C1, Android 15, 576 × 1280, densidad 234, letra 1.1.
- Compilación de desarrollo; no es una prueba de tienda.

## Dictamen

**PASS limitado** para el defecto de imagen fija con «Reducir movimiento». El diff añade `height: 'auto'` exactamente en el póster 16:9 y en las dos imágenes cuadradas de `OwnExerciseMedia`, conservando `width: '100%'`, `aspectRatio`, `contain` y el fondo. El informe aporta antes/después en el mismo Android. Este PASS acredita únicamente ese desborde.

**REVISAR el paquete Android general.** El mismo informe deja abiertos:

1. Pantalla roja al soltar `EdButton`; `d2e299b9` no modifica ese componente.
2. Texto del registro que pasa bajo la barra de estado al desplazar.
3. Letra al máximo, Atrás nativo, comida/agua/peso, Dorsales, arranque y logcat sin prueba.
4. Algunas capturas oscuras pueden corresponder a una pantalla o posición anterior.
5. Las animaciones se apagaron para esquivar el fallo de botón; eso reduce la cobertura del recorrido normal.

## Reglas de cierre

- No presentar esta prueba como validación del paquete UI aprobado ni como release.
- Exigir commit separado del botón salmón y reproducir pulsar/soltar en Android de desarrollo.
- Repetir registro con barra de estado, letra máxima y Atrás nativo.
- Probar Dorsales y Registrar después de integrar los nuevos activos.
- Separar claramente prueba web, Android de desarrollo y candidata de tienda.

No se cambió código desde Diseño ni se usaron datos personales.
