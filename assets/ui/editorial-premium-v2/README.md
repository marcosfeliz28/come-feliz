# Come Feliz · propuesta 2.5D/3D V2

**Estado: propuesta visual en curso.** No integrada en `src`, no publicada, no aprobada como paquete por Marcos. La indicación «CLARO TODO ASI!!!!» confirma la dirección global 2.5D/3D, no sustituye el pase individual de cada archivo.

## Dirección

La interfaz usa superficies minerales con volumen controlado, bordes biselados finos, sombras de contacto, microtextura y metal satinado. El texto sigue limpio y vectorial. Iconos de privacidad y perfil pasan de un trazo plano a un candado de 64 px y un retrato fotográfico de muestra con marco de cerámica/titanio. El teléfono es una foto de producto genérica sin marca. El lujo se expresa por material y ejecución, no por dorado o brillo excesivo.

## Activos y su estado

| Pieza | Archivo | Dimensiones / SHA-256 | Estado |
| --- | --- | --- | --- |
| Teléfono para Ajustes | `fotos/ajustes-12-telefono-premium-v2.png` | 1586 × 992; `3aa743efc0b35786d8d995d5bc2d1a895358bde26124f95d7a692c3214c0f7c0` | PASS editorial como foto y para el encuadre integrado en la pantalla V2 revisada a 390 claro/oscuro; bandas de cabecera dimensionadas para conservar teléfono y vaso completos. Candidata visual, no integrada. |
| Candado Privacy | `iconos/privacidad-candado-premium-v1.png` | 1312 × 1199 RGBA; `c83a41b9d1fd7f8d76192c5fdfcb1b5257bbc17a36f95fd299312138476588d6` | PASS como pieza ornamental a 64 px en tile con etiqueta. No bajar a 32 px; revisión completa en su ficha. |
| Retrato de perfil | `fotos/perfil-01-retrato-ilustrativo.png` | 1254 × 1254; `be42c07437d339740dc1e5061c5ae5d6dbe8051c7ff3e863e3bde845c64c9dcb` | PASS para muestra estática con texto “Sample portrait” a 16 px; no es cuenta real. Revisiones en su ficha. |
| Vista de Perfil | `fotos/perfil-muestras.html` | HTML SHA `29e53738443748a5b3fbc51a924b2873f775b87db8ad27f35e5ab4bce135a813` | PASS como muestra EN, 320/390, claro/oscuro; no prueba de app. |

Las referencias aprobadas 10 y 24 permanecen intactas. La primera generación de teléfono `ajustes-12-telefono-premium-v1.png` se conserva como REVISAR, no se usará: su módulo de cámaras evocaba una marca y podía cortarse en 390.

## Pantalla Coach V2

`coach-premium-v2.html` es una propuesta estática e independiente. Usa la foto 24 aprobada intacta, con la leyenda fuera del motivo, y representa a Marcos con MF hasta que él aporte su retrato. El cargo en inglés está en Title Case: **Fitness and Transformation Coach**. Retos y mensajes indican “Soon/Pronto”. Ninguna ruta o acción se activa.

| Archivo | Dimensiones / SHA-256 | Estado |
| --- | --- | --- |
| `coach-premium-v2.html` | SHA `8b8ec6d88b12ee901d10d4d94a512a5323687cd7d61d9055278dc311c33bae31` | Candidata; PASS del autor y del producto, PASS editorial limitado a EN/claro/390. Pendiente aprobación de Marcos e integración. |
| `capturas/coach-v2/coach-v2-en-light-390x844.png` | 390 × 844; SHA `947dae52ae466756e77d49fec8c623cfbdef7015cddf08bdb8a97b4da51f29fd` | Captura de revisión Chromium, no prueba de app. |

Trazabilidad, autocontrol y dictámenes por archivo en [`FICHA-COACH-01.md`](FICHA-COACH-01.md). La aprobación de Marcos, integración y teléfono siguen pendientes.

## Mockup estático

`ajustes-premium-v2.html` reúne teléfono, cara de muestra, candado y superficies táctiles. Permite `?theme=dark` y `?lang=es`. No tiene rutas ni cambia estados; los botones son solo representación. El original de la foto 10, el PNG 24 aprobado y los activos generados se mantienen separados, no se extraen de compuestos. La revisión de Ajustes está documentada en `capturas/editorial-final2/` y `capturas/product-final2/`; cubre 12 casos 320/390, EN/ES, claro/oscuro, no prueba de app. Coach V2 se revisa por separado en su ficha.
