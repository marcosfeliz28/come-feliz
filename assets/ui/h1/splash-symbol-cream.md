# H1 · Símbolo de arranque sobre crema

Archivo: `splash-symbol-cream.svg`  
Uso previsto: modo claro con fondo nativo `#F7F5F1`.  
La versión oscura existente no cambia: fondo bosque `#10201B` y símbolo claro actual.

## Contraste medido

| Pieza | Color | Contraste sobre `#F7F5F1` | Criterio |
|---|---|---:|---|
| Tazón | `#183E33` | 10.86:1 | Silueta principal claramente legible |
| Borde del tazón | `#10201B` | 15.50:1 | Define el borde superior |
| Arco | `#D96948` | 3.18:1 | Elemento gráfico grueso, no texto |
| Hoja | `#92D3B0` | 1.59:1 | Relleno decorativo; contorno bosque de 10.86:1 conserva la forma |
| Acento circular | `#D96948` | 3.18:1 | Contorno bosque de 10.86:1; no comunica estado |

Los valores se calcularon con luminancia relativa WCAG. Ningún color de bajo contraste queda como único límite de una forma ni comunica texto, selección o estado.

## Exportación

- SVG maestro transparente, `viewBox="0 0 1024 1024"`, sin texto visible ni fondo incorporado.
- El fondo debe seguir siendo una propiedad nativa del splash: crema `#F7F5F1` en claro y bosque `#10201B` en oscuro.
- Al integrar, exportar desde este maestro a PNG sRGB de 1024 × 1024 con transparencia; no escalar una captura ni rasterizar la pantalla completa.
- Mantener proporción, centrado y zona segura del símbolo; no añadir sombra, halo, brillo plástico o gradiente.
- Conservar `splash-icon.png` / variante oscura actuales hasta comparar ambos modos en un dispositivo.
- Este lote entrega únicamente el SVG claro. No cambia `app.config.ts` ni produce PNG.

## Verificación realizada

- Fuente SVG inspeccionada: fondo transparente, seis elementos vectoriales, sin imagen incrustada.
- Colores y contrastes calculados.
- No hubo render local ni prueba en teléfono porque el entorno de ejecución no estaba disponible.
