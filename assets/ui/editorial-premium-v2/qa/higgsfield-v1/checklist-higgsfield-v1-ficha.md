# Checklist 3D para Plan personalizado · Higgsfield V1

**Estado:** PASS técnico, editorial y de producto como icono estático; falta aprobación final de Marcos. El icono ya aparece en la maqueta candidata `servicios-premium-v3.html`; esa pantalla tiene ficha y PASS independiente aparte. No está en `src`, no es prueba de app/teléfono ni arte listo para imprenta.

## Pieza y criterios

- **Destino:** medallón del servicio «Plan personalizado» en el hub Retos y planes.
- **Uso permitido:** clipboard 3D con tres checks terracota como pictograma de lista/plan. No acredita cumplimiento, validación clínica ni certificación.
- **Criterio:** identificable a 32 px en claro y oscuro, clip y hoja completos, contraste suficiente, superficie mineral/metal mate, fondo transparente y sin halo dominante.
- **Origen:** Higgsfield, imagen generada individualmente; original intacto.

## Archivo y revisiones

| Archivo | SHA-256 | Dictamen |
|---|---|---|
| `../../art/higgsfield-v1/checklist-higgsfield-v1.png` | `c77c82b4e488d198996b0e0faffde166435b317f7392d9aa90d943d0eb4acb82` | Autor PASS visual. Editorial PASS limitado; Producto PASS. RGBA 2048². |
| `checklist-v1-mobile-light.png` | `10207249e07f2501bfb138e87afdd6d2666762643e254d3e68db28ac90174037` | Composición estática clara; no captura de página integrada. |
| `checklist-v1-mobile-dark.png` | `4a3bc2504e6d9a09c4296ce767637f90afa0579a5e9fa0043b9fe4d4e9cf72dd` | Composición estática oscura; no captura de página integrada. |

## Triple chequeo por SHA exacto

1. **Autor técnico · ChatGPT · PASS limitado:** abrió el original a tamaño completo y los controles de ambos temas. Clipboard centrado y completo; hoja crema, borde de titanio, soporte verde y checks terracota reconocibles. Tipografía no aplicable: no tiene letras embebidas. La lectura simplificada a 32 px conserva pinza, hoja y tres checks.
2. **Editorial independiente · `/root/editorial_supplements` · PASS limitado:** abrió los tres archivos exactos y verificó 32 × 32 px. Materiales con espesor y textura cuidada, pertinencia como checklist y tono profesional. Observa residuos de alfa muy bajo: componentes desconectados suman 75.021 píxeles con alfa máximo 2/255. No afectan los controles vistos; no se declara alfa absolutamente limpio. Los checks no deben sugerir certificación.
3. **Producto independiente · `/root/auditoria_paridad` · PASS limitado:** abrió controles y recompuso desde el original en memoria a 32 px. Checks y pinza legibles, cuatro esquinas alfa 0, sin halo ni fondo rectangular perceptible. Sirve como apoyo al título «Plan personalizado».
4. **Reverificación del autor:** reabrió original y controles finales; hashes coinciden con los dictámenes. Este cierre se limita al archivo/icono y sus composiciones estáticas.

## Aprobación y pendientes

La aprobación de Marcos de este archivo específico queda pendiente. La integración candidata vigente es `servicios-premium-v3.html`; revisar su ficha separada para HTML/capturas. El pase de icono no sustituye al de la pantalla. No reutilizar el PASS del icono como PASS de pantalla, app o teléfono.
