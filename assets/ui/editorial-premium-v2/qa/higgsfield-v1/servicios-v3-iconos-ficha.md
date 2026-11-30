# Servicios V3 · integración de trofeo, checklist y glúteos

**Estado:** triple PASS del prototipo web estático y sus cuatro capturas. Las tres imágenes originales también tienen pases independientes por separado. Pendiente aprobación de Marcos para esta pantalla integrada. No está en `src`, no activa compras ni rutas, y no acredita app o teléfono.

## Referencias y cambios

- Rama de trabajo: `chatgpt/visual`; fuente funcional: rama `claude/expo-calorie-counter-app-8ltevm`.
- Se conserva `servicios-premium-v2.html` intacto. El HTML V3 añade los originales Higgsfield para las tres filas de servicio, con SVG original preservado para Recursos.
- Iconos exactos: trofeo `54f25582a20ec39770e191dcad1d608dd55dea4b90a2fbedf809096f19d413ec`; checklist `c77c82b4e488d198996b0e0faffde166435b317f7392d9aa90d943d0eb4acb82`; glúteos `e781beee44e65e3d0a7f11b00f9b012f9f49dbf03cea66c6565aa3d97904f8b3`.
- El primer corte HTML/capturas fue `REVISAR`: pedestal del trofeo y borde inferior del checklist se recortaban, y el icono de glúteos desbordaba el espacio a 320 px. Se redujeron y centraron los dos primeros motivos al 88 % de su cara, y se conservó el espacio adaptativo del icono de glúteos. Los originales no se alteraron.
- El trofeo y el checklist usan placa crema y marco satinado comunes; glúteos conserva su propio aro integrado. Las tres imágenes siguen siendo apoyo, no certificación o evidencia de resultados.

## Archivos finales

| Archivo | Dimensiones | SHA-256 |
|---|---:|---|
| `../../servicios-premium-v3.html` | HTML estático | `71afbf0d0b341b19726a20f5a8673d19e3aeab85d1665a06feb0707c2587b195` |
| `servicios-v3-icons-es-light-390.png` | 390 × 844 | `f7c16cc99ef519d293afa6db21bd63bd303c588c14a596b431afd37014b4db82` |
| `servicios-v3-icons-es-dark-390.png` | 390 × 844 | `a4ba489730fbfbb563a601d9a46d1cb29a986151aa475f50f71027dfede70e1e` |
| `servicios-v3-icons-es-light-320.png` | 320 × 700 | `812ba0ea9dddeefc3c9352a9f40785ffca30e59cf668c90c2fe1e1e276fc15f5` |
| `servicios-v3-icons-es-dark-320.png` | 320 × 700 | `ad8b6d63298bea02d6662bff9c11609aa39d397fc6e021d2cd64d6fbff9e9780` |

## Triple chequeo exacto

1. **Autor técnico · PASS:** abrió las cuatro capturas después de corregir el tamaño. Trofeo, checklist y glúteos aparecen completos, en claro y oscuro. Recorridos DOM a 320/390, ES/EN y claro/oscuro: scroll interno disponible, 0 overflow horizontal, tres imágenes locales con 2048 × 2048 natural, títulos/estados intactos, texto esencial de 16 px. A 320 el último renglón y «No disponible» continúan bajo el primer viewport, pero se leen al desplazar.
2. **Editorial independiente · `/root/editorial_supplements` · PASS:** abrió las cuatro capturas y el HTML final. Confirmó cohesión adulta, jerarquía, legibilidad, ausencia de recortes/colisiones y materiales compatibles. Caja de trofeo/checklist: 42,23 px dentro de cara de 50 px a 390; 36,95 px dentro de cara de 44 px a 320. Glúteos: 52,8 px en caja de 60 y 47,5 px en caja de 54.
3. **Producto independiente · `/root/auditoria_paridad` · PASS:** abrió cuatro PNG, comparó píxeles contra Chromium (0 diferencias RGB en los cuatro), comprobó recursos cargados, sin errores ni overflow y revisó scroll hasta Biblioteca/609 y la nota del rol.
4. **Reverificación del autor:** reabrió cada captura final y volvió a calcular hashes; coinciden con los dos dictámenes. La integración se limita a HTML web estático y una muestra visual.

## Límites

Las capturas representan el viewport inicial; en 320 × 700 la tercera tarjeta y su etiqueta continúan bajo el borde inferior dentro del contenedor con scroll. Dictamen independiente de pantalla web, no prueba en app, teléfono, modo de accesibilidad del sistema, compra, interacción funcional o impresión. Requiere aprobación de Marcos antes de pasar a integración nativa.
