# Emblema 3D para el plan de glúteos · Higgsfield V2

**Estado:** candidato visual con triple PASS limitado a archivo e icono estático. Falta aprobación individual de Marcos, integración en el HTML de Servicios, revisión en pantallas finales y prueba nativa/teléfono. No es arte de imprenta.

## Pieza y uso

- **ID y destino:** Servicio «Plan aumento de glúteos», fila no disponible en el hub Retos y planes; icono complementario del rótulo y estado. No representa anatomía, cuerpo ni resultado.
- **Fuente de producto:** `src/app/plan-product.tsx`, `src/components/coachServicesEditorial.tsx`, `src/lib/plans.ts`, `src/i18n/{es,en}.ts`, rama `claude/expo-calorie-counter-app-8ltevm`; el trabajo aquí es una propuesta visual en `chatgpt/visual`.
- **Contenido permitido:** un short de entrenamiento sin persona, piel expuesta, forma corporal, marca, texto, promesa ni símbolo médico; metal cepillado, cerámica crema, tela verde bosque y costuras terracota.
- **Criterio móvil:** silueta legible a 32 px sobre claro/oscuro; aro completo con margen transparente; el rótulo «Glúteos» da el contexto porque la prenda aislada significa ropa deportiva.
- **Salida:** original generado PNG RGBA 2048 × 2048, más archivo de entrega con margen circular transparente; dos controles estáticos 390 × 844.

## Origen y versiones

| Versión | Ruta | SHA-256 | Resultado |
|---|---|---|---|
| V1 generada | `../../art/higgsfield-v1/glutes-higgsfield-v1.png` | `6a0c19cc9fec71f84f34652470ef6d1648c47730508a4c3985935d502445320a` | REVISAR: pantalón y placa casi se fundían a 32 px; el motivo podía leerse como ropa genérica. Se conserva, no se integra. |
| V2 original Higgsfield | `../../art/higgsfield-v1/glutes-higgsfield-v2.png` | `072623d67ce182f543d4a512f63be7bb64faf2d51e8e56b427a31c4553be3f7e` | Original generado conservado; el fondo crema separa mejor las perneras. |
| V2 entrega con margen | `../../art/higgsfield-v1/glutes-higgsfield-v2-icon.png` | `e781beee44e65e3d0a7f11b00f9b012f9f49dbf03cea66c6565aa3d97904f8b3` | Corte final revisado. Escalado centrado a 1860 px dentro de 2048 px y enmascarado contra el alfa original para dejar margen, limpiar motas periféricas y preservar antialias. RGBA, 94 px de margen mínimo, cuatro esquinas transparentes. |

La máscara anterior que produjo un cuadrado negro fue RECHAZADA y no se entrega. El archivo final se verificó con las cuatro esquinas alfa 0 antes de componer los controles.

### Generación Higgsfield

- Modelo `gpt_image_2_6`, calidad alta, 2K, fondo transparente.
- Job de V1: `37679e5f-f53e-4c1f-b844-2bc42f81cf35`.
- Job de V2: `b32097dd-e331-4d8f-bbc6-cceec4010936`.
- Cotización V2: 2 créditos exactos; se procedió bajo la autorización permanente de Marcos para cotizaciones menores de cinco.
- URL original de V2: `https://d8j0ntlcm91z4.cloudfront.net/user_3JGyxIus2tz7A2KklVELJT43v6Y/hf_20261129_234801_b32097dd-e331-4d8f-bbc6-cceec4010936.png`.

## Lecturas y referencias antes de la imagen

Se releyeron `.agents/skills/come-feliz-editorial/SKILL.md`, el prompt por pieza, el recordatorio y el prompt maestro; se inspeccionó el contexto de Servicios y el SVG previo. SHA de lectura:

- Skill: `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab`.
- Prompt por pieza: `fb083c44a01e53e93c7216ec7d5b116c1abae45277eb4d98e7c83ca1433b6195`.
- Recordatorio: `ccf4a454e292ed2177bbf38dd8a30273f422d09b14a4a6912936a1790af31ebc`.
- Prompt maestro: `0177681ba61bceca6afe52c8de836078e2d34f12dad2a450df2cfd98cd665658`.

## Triple chequeo sobre los bytes finales

### 1. Autor técnico · PASS limitado

Reabrió la generación original y la salida final, más composiciones clara y oscura. Cuatro pasadas: (a) composición centrada y lectura del emblema; (b) prenda sin figura humana ni anatomía; (c) tejido, costura, metal y luz coherentes; (d) no hay texto ni control embebido, aro completo, alpha transparente y margen suficiente. En composición final el emblema permanece legible a 32 px; el detalle fino se pierde como corresponde. No se tocó `src`.

### 2. Editorial independiente · PASS

Responsable `/root/editorial_supplements`, fecha 2026-11-29. Abrió el original final y ambos controles exactos. Confirmó calidad de materiales, tono respetuoso, aro completo, 94 px mínimos transparentes y lectura del short a 32 px. Advierte que requiere el rótulo «Glúteos» y que 694 píxeles con alfa 1/255 son residuo imperceptible; no se afirma limpieza absoluta de todo residuo.

### 3. Producto independiente · PASS

Responsable `/root/auditoria_paridad`, fecha 2026-11-29. Abrió hashes exactos y recompuso el original a 32 px sobre ambos temas. Cuatro esquinas alfa 0, 1.556.007 píxeles transparentes, bbox de alfa positivo `(94,94)-(1926,1954)`, aro completo, sin halo rectangular ni fondo negro. Uso válido con rótulo y estado del plan. No probó app ni teléfono.

### 4. Reverificación del autor

Reabrió la salida PNG completa reducida para inspección y ambos controles de 390 × 844. Los dos revisores confirmaron los mismos SHA antes/después del pase. La ficha se limita al asset; no certifica HTML integrado ni el botón dentro de la pantalla.

## SHA de los controles estáticos

| Archivo | SHA-256 | Alcance |
|---|---|---|
| `glutes-v2-icon-mobile-light.png` | `fa0c8f8d3e9f20bb7bd32c1be7e845deac85f0c6d252b68850f34c230f367d5a` | Composición estática 390 × 844, fondo claro. |
| `glutes-v2-icon-mobile-dark.png` | `fb97f1988984069fc10c1044dd6955834f4fd4d84cdd3b7e9389b8d5bc3e34ec` | Composición estática 390 × 844, fondo oscuro. |

## Aprobación y límites

La aprobación de Marcos queda pendiente para este archivo final. PASS de archivo no significa integración, interacción, accesibilidad completa, prueba en app/teléfono, aprobación de todas las ilustraciones, revisión profesional de copy o aptitud para impresión. No publicar ni copiar a `aprobados/` hasta que Marcos lo apruebe expresamente.
