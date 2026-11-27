# Aprobación visual · Oblicuos, Lumbares y Cuádriceps

Marcos abrió las seis vistas finales de [Oblicuos, Lumbares y Cuádriceps](../lote-40/QA-PENDIENTES-OBLICUOS-LUMBARES-CUADRICEPS.md), claro y oscuro, y respondió: **«Me parece en perfecta, puedes proseguir»**. El visto bueno se aplica a esas seis composiciones, y a los originales sueltos exactos que muestran para construirlas, tras inspección individual de los nueve originales por el auditor. Son diseños visualmente aprobados; la integración, reproducción funcional, anatomía clínica y teléfono siguen sin probar.

La foto 22 de Oblicuos ya estaba aprobada en [la entrega anterior](APROBACION-TIPO-NAV-V2.md); conserva SHA-256 `7adc668b52606135d1d2201dd9ed56fa69d10efd7c61f920f28d4e9c6bf45cdc` y blob `6961451c346972bca08bb34fd12cd0eb9bb2d286`. Las demás piezas no se duplican en `aprobados/`: sus rutas de origen son los archivos aprobados y sus hashes fijan la versión. El nuevo Cuádriceps aprobado es esta composición editable; sustituye como referencia de trabajo al compuesto histórico que no se pudo recuperar, sin afirmar que sea el mismo PNG.

| Zona y uso | Original exacto | Píxeles | SHA-256 | Blob Git |
|---|---|---:|---|---|
| Oblicuos · medallón | [18](../lote-40/candidatas/18-oblicuos-anatomia.png) | 1254² | `eee5a3598a98d656bf7969d7a9c4b9c33de9402df5a13a91462ac2e5cfddc7a5` | `e8fc2f3445597cc842d119ad1d12430ecee4b0e8` |
| Oblicuos · tarjeta | [19](../lote-40/candidatas/19-oblicuos-anatomia-3d.png) | 1254² | `97cb008a6ce4be6a098e7b8c5fb1b47008cc371fbee711f776db070f8d1f804e` | `7d9141f18dc3efcfb4539ccea4c7640566ae1eb9` |
| Lumbares · foto | [21](../lote-40/candidatas/21-lumbares-hero.png) | 1024 × 1536 | `2488f1df5f9adeaf552f866551da8892bb3a9d481b9cbe606a28042c3074269a` | `53e2d5d1a4c53458b0db89ce9d7126b90ba56f11` |
| Lumbares · medallón | [22](../lote-40/candidatas/22-lumbares-anatomia.png) | 1254² | `af29e6bcacda8bf89cc324f17479689ad1b526d8a4dbcd73a506e577c347d52f` | `ff4dd572c1fae2844095868458a79c4ae4cd340c` |
| Lumbares · tarjeta | [23](../lote-40/candidatas/23-lumbares-anatomia-3d.png) | 1254² | `8bda8d67ef30c38a0418deba3fd11359f990262bf59a470f6945f0a03c06bcd1` | `e7e854d0ab5ac7e688c2ad44a56ea7d2e0717fc9` |
| Cuádriceps · foto | [40](../lote-40/candidatas/40-cuadriceps-hero.png) | 1536 × 1024 | `d3fff7c8e8b22474073930b9521caea0631506d2bfbe468437e048cbfc32664e` | `f23513598881f8adba0a38c691157f29372da1ed` |
| Cuádriceps · medallón | [40a](../lote-40/candidatas/40a-cuadriceps-anatomia.png) | 1254² | `41b73143c2c2eb29b31d05ebff143973c9bcf94b7fb97017a28942f0932cc6ce` | `f32944fdd2e33f461c068740a775ab9988300bc1` |
| Cuádriceps · tarjeta | [40b](../lote-40/candidatas/40b-cuadriceps-anatomia-3d.png) | 1254² | `c462067483304134bf8ecb725ef0ec019f3b410f6c6bd558d992ecdb150508d9` | `b679756218091b0d56ffda1fec1527cc00e954bb` |

| Composición aprobada | Píxeles | SHA-256 | Blob Git |
|---|---:|---|---|
| [Oblicuos claro](../tipo-nav-v2/renders/oblicuos-light.png) | 780 × 1688 | `fbb83f6b367b6362bec7bb6612885ff775ee27145e9c09b2a9a27393750942a5` | `244549a553721a4efe3fc61155ff9de4502e03da` |
| [Oblicuos oscuro](../tipo-nav-v2/renders/oblicuos-dark.png) | 780 × 1688 | `f3d86733758effadcc3908e5f4d4cc96653fab84276cc8a07e531445fd7e4388` | `975ca08511799ea4a82de9de830585652af9d0bd` |
| [Lumbares claro](../tipo-nav-v2/renders/lumbares-light.png) | 780 × 1688 | `ee6d2dd3b373e63e8acef92a087619e274bd0f1aa8b0b7bd385852ca14e90792` | `6a536ab282fb5e6cd21f7718cfb6717bb11e3601` |
| [Lumbares oscuro](../tipo-nav-v2/renders/lumbares-dark.png) | 780 × 1688 | `85cf70062a6f9f8d8cc5db00c066a90dc83a50008158ab591ec87b1dcbb06bce` | `0e5c47f7124b3882ce1eb3f56e8bd14a8d517710` |
| [Cuádriceps claro](../tipo-nav-v2/renders/cuadriceps-light.png) | 780 × 1688 | `521f57479278e0c77d33fef61f3121b859f6e5e44d30413c755f1f249c66b47f` | `fd4b96dea2c4a7bfa18378bd835654b211f52e8f` |
| [Cuádriceps oscuro](../tipo-nav-v2/renders/cuadriceps-dark.png) | 780 × 1688 | `0013118674e8c9ecc87359be2056be5a9672284577f29419698b2ae696d96de2` | `361fef9d5e79ee1870fd539e36781c918b23c6a9` |

## Handoff a Claude

- Montar foto, medallón y arte de tarjeta como recursos separados, con texto, iconos y controles en código. Reproducir el encuadre de [preview.html](../tipo-nav-v2/preview.html), no colocar el PNG compuesto en la pantalla.
- Conectar las claves reales `obliques`, `lowerBack` y `quads`. Oblicuos usa `plancha-lateral-corta` con rótulo exacto «Plancha lateral con rodillas apoyadas». Lumbares muestra cero ejercicios específicos verificados en el catálogo actual; no inventar uno. Cuádriceps tiene siete ejercicios propios, dos visibles en la referencia.
- Usar los videos existentes por ID; no regenerar ni copiar los MP4. Conservar el atlas 3D actual y el respaldo 2D.
- Entregar capturas ES/EN, 320/390, claro/oscuro y reportar por separado app, teléfono, texto ampliado y Atrás nativo. Las vistas aprobadas en esta ficha solo pasaron revisión de archivo/web.
- Marcos pidió más detalle, alta definición y botones tridimensionales animados. El tratamiento de botón se especificará aparte como código editable, con contraste, foco y movimiento reducido. La aprobación de las seis vistas no implica que ese comportamiento nuevo ya esté implementado ni probado.
