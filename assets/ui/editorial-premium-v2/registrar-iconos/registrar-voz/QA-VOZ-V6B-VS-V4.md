# Voz · cotejo privado V6b 3D frente a V4 vectorial

**Resultado: REVISAR V6b. No sustituir V4 ni integrar.** Esta es una revisión de archivos exactos, no una nueva generación o prueba en app.

## Identidad y fuente

- Biblioteca privada: «Voz V6b - Prueba 3D Come Feliz», `libfile_fde3_f-48724c554ff88191b3781d4713cdb4b2_00021c7591648191a2873caeaff1ea36`. ZIP SHA-256 `db13c232017cabf02f1096ac8937830a915f9a7b8c95229f646b9d93de80b64a`, 1 257 115 bytes. Se materializó solo para inspección, fuera del repositorio.
- Original `voz-v6b.png` dentro del ZIP: SHA-256 `5f1e922a19322c1346515eb179fb753ec8992696cec14d08437aa5c9849ea61e`, 1024² RGBA, 973 721 bytes. Coincide exactamente con la nota de Dot en sala `e9c93cbd`.
- Fuente editable `voz-v6b.blend`: SHA-256 `3181ab94b4a2490a3f26a0d0b2288d31ddba7924c22d9940529ed575244006bf`. Exportación `voz-v6b-56.png`: SHA-256 `74a4c31b4f85822d575887ecb195b38baa80700c0af0d939f830d6f7167a0d8d`.
- V4 de comparación: `registrar-voz-vector-v4.svg`, SHA-256 `f1f457cc2cd20c47c09e9915a7a48675f23a7cf447b0eefce13d8f4f8e140487`. Tampoco está aprobada editorialmente.
- `qa-comparacion-v4-v6b-48-56.png` es una lámina derivada para cotejo a píxeles reales, no reemplaza ningún original. V6b 48 px se redujo desde su maestro con LANCZOS; V6b 56 px es la exportación exacta del ZIP. Fondos `primarySoft` `#FBECE3` y `#3B231A`.

## Medida y observación visual

| Control | V4 | V6b |
|---|---|---|
| Alfa de los cuatro bordes | 0 en PNG 512 | 0 en PNG 1024 |
| Ancho útil, alfa ≥128, caja 56 | 34,6 px desde PNG 512 | 33,91 px desde original 1024; queda 0,09 px debajo de la meta 34 |
| 48–56 px claro | Silueta de micrófono inequívoca; material plano | Volumen más físico; tejido de rejilla se funde a 48 |
| 48–56 px oscuro | Rejilla, yugo y cápsula separados | Cápsula oscura pierde definición; se lee peor que V4 |
| Original ampliado | Rejilla repetitiva y metal simplificado | Malla de alambre ondulada y gruesa, verde más turquesa que bosque, base disco dominante, facetas y ruido en metal/yugo |

V6b mejora la profundidad y evita el halo cromático de los PNG V1–V3, pero no alcanza el acabado del candado de Privacidad. A 48 px la silueta se vuelve ambigua. El dato de ancho por sí solo no la aprueba.

## Pases disponibles sobre el SHA del maestro V6b

1. **Autor, Dot: REVISAR.** Verificó Blender 4.3.2, alfa y tamaño; falta revisión externa. Está registrado en la sala `e9c93cbd` y `FICHA.txt` del ZIP.
2. **Editorial independiente, `voz_editorial_qa`: REVISAR.** Abrió maestro y 48/56 en ambos temas; señaló la malla ondulada, turquesa, base grande y ruido/facetas. Verificó el SHA exacto.
3. **Producto independiente, `voz_product_qa`: REVISAR.** Verificó SHA, 1024² RGBA, alfa, ancho 33,91/56 y los dos fondos; en oscuro y a 48 pierde lectura respecto a V4.

No hay visto bueno de Marcos para V6b, integración de Claude, prueba de ruta RN, teclado, accesibilidad nativa o teléfono. El ZIP no se copió a `assets/` ni se publicó; solo esta prueba derivada y el informe.

## Criterio para una corrección posterior

Conservar geometría editable y mejorar la malla para que parezca tejido acústico fino, no alambre decorativo. Reducir la base, oscurecer el esmalte hacia bosque y aumentar muestras/antialias para eliminar ruido y facetas del metal. Tras cambiar el render, medir de nuevo el SHA, alfa, ancho útil ≥34/56 y lectura inequívoca a 48/56 en ambos fondos, con los dos pases independientes repetidos. No generar otra variante ni instalar por este informe.
