# Servicios V3 · iconos aprobados para integración

**Fuente inmutable:** commit `45d30b5f6601dd4bd86f6407a20ac12c2342abb1`. Marcos aprobó el trofeo V2, el checklist V1, el emblema de glúteos V2 con margen y la dirección de Servicios V3 según el encargo de coordinación de este lote. La ficha previa del HTML aún decía «pendiente aprobación» en el momento de aquel commit; esta nota registra la aprobación posterior, no modifica esa historia.

## Qué entregar a la app

- Los nueve PNG `trofeo-{56,112,168}.png`, `checklist-{56,112,168}.png` y `gluteos-{56,112,168}.png` se exportaron directamente de los tres maestros RGBA 2048 × 2048 identificados en `manifest.json`. No hubo generación nueva ni cambio en originales.
- Relación: trofeo → Retos; checklist → Mi plan; glúteos → Plan aumento de glúteos. Mantener los rótulos y estados reales de la app; el emblema de short solo tiene contexto con el texto «Glúteos».
- Usar el recurso 56 px como tamaño base, 112 px para densidad 2× y 168 px para 3×. La caja visual de la pantalla no tiene por qué medir 56 dp: conservar las medidas CSS/React Native de la maqueta V3 y `contain`, sin recortar el motivo.
- Los maestros permanecen en `assets/ui/editorial-premium-v2/art/higgsfield-v1/` del commit fuente. Verificar SHA del manifiesto antes de incorporar a la rama de implementación.

## Pantalla V3

`assets/ui/editorial-premium-v2/servicios-premium-v3.html` es una pantalla **editable**: texto, tarjetas, estados y estructura siguen siendo HTML/CSS. No se rasteriza en 56, 112 o 168 px. SHA-256 de la versión de referencia: `71afbf0d0b341b19726a20f5a8673d19e3aeab85d1665a06feb0707c2587b195`.

Las cuatro capturas de control existentes están en `assets/ui/editorial-premium-v2/qa/higgsfield-v1/servicios-v3-icons-es-{light,dark}-{320,390}.png` del mismo commit. SHA-256, dimensiones y triple dictamen web constan en `servicios-v3-iconos-ficha.md` de ese directorio. Son evidencia visual del prototipo, no archivos de interfaz para instalar. La captura a 320 requiere desplazamiento para ver toda la tercera tarjeta.

## Tres pases de QA de esta exportación

1. **Identidad y origen:** `git show` del commit fijado, SHA-256 completo de cada maestro, dimensión 2048² y modo RGBA comprobados antes de exportar. El script falla si cambia un byte fuente.
2. **Técnico por salida:** reapertura de los nueve archivos, tamaño exacto 56²/112²/168², modo RGBA, alfa con píxeles transparentes y caja visible (alfa ≥ 8) separada de los cuatro bordes. Margen visible mínimo: trofeo 2/5/8 px; checklist 3/6/9 px; glúteos 2/5/7 px en 56/112/168. Los SHA finales y bytes figuran en `manifest.json`.
3. **Visual:** `control-claro-oscuro.png` compone los PNG 168 sobre crema y bosque; se abrieron también los iconos a 56 px, en especial glúteos. Los tres motivos se reconocen, los marcos y asas quedan completos y no aparece rectángulo negro. El detalle fino del short disminuye a 56 px, por lo que el rótulo sigue siendo obligatorio.

**Límites:** revisión de archivos y composición local. No prueba la app, el teléfono, accesibilidad del sistema ni navegación. Claude debe comprobar claro/oscuro, 320/390, reflujo, foco, estados y descarga/reproducción según la ruta real antes de marcar integrado. Sin publicación ni modificación de `src` en esta entrega.
