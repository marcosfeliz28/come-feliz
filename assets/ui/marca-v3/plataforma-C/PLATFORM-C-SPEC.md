# Come Feliz · derivados de plataforma del monograma C

Estado: **C aprobado por Marcos como icono elegido**. Derivados preparados desde el máster exacto; **integración y prueba en dispositivo pendientes**.

## Fuente única

- Máster: `../C-cf-tenedor.png`
- Dimensiones: 1024 × 1024 px, RGBA.
- SHA-256: `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`
- Caja alfa del símbolo en el máster: x 110–875, y 99–935 (766 × 837 px, incluida la sombra corta original).
- Regla: ningún derivado se extrajo de la lámina ni se regeneró. Solo se aplicaron escala proporcional, centrado, fondo aprobado o máscara alfa monocroma.

## Entregables

| Archivo | Uso | Formato verificado | Transformación | SHA-256 |
| --- | --- | --- | --- | --- |
| `ios-icon-1024.png` | Icono iOS | 1024 × 1024, RGB, sin alfa | Máster a 930 px, centrado; fondo bosque `#10201B` | `A74F9DBB3ED3236DE5B1E7C87D65AEC2BC9D922EB77DA090DEB0311ABFF0B0FB` |
| `android-foreground-1024.png` | Adaptive foreground | 1024 × 1024, RGBA | Máster a 783 px, centrado | `BEB0A906A9E07EC4ECB832BC94029D5B541E6C5FA244C43311A374C8C9D6AC90` |
| `android-background-1024.png` | Adaptive background | 1024 × 1024, RGB, sin alfa | Bosque sólido `#10201B` | `1825573FB72D3C266AFCE289A6A870C7F61D241C71C45A0B3F5B486D5F56D042` |
| `android-monochrome-1024.png` | Themed icon Android | 1024 × 1024, RGBA | Silueta blanca desde alfa del foreground; sombra eliminada | `418B5A494699C058E9265ED45DA9CA5A04CECC41D4A5151C9B597BB07E14E7F7` |
| `splash-symbol-transparent-1024.png` | Símbolo nativo de splash | 1024 × 1024, RGBA | Máster a 850 px, centrado, sin texto | `D3D3350323A51F39339F8D2C0BB4D8493FD44EC6FA93C11FB7ECE8B9823DC223` |
| `splash-symbol-light-1024.png` | Prueba splash claro | 1024 × 1024, RGB | Símbolo anterior sobre crema `#F7F5F1` | `6A9451533763D2068EF27A532612935ABD8A6D55941CE4E6A5062554C321942C` |
| `splash-symbol-dark-1024.png` | Prueba splash oscuro | 1024 × 1024, RGB | Símbolo anterior sobre bosque `#10201B` | `003EFFD71A58C0318B7112D89403450A55954E2842456589BCD46E17CE0AE9BB` |
| `notification-white-96.png` | Notificación Android | 96 × 96, RGBA | Silueta blanca desde alfa, sin sombra ni color | `32E3086EE5A35E9553EBF1017245B2FC07A18E0F000DBCD712159B56071878EC` |
| `favicon-48.png` | Favicon | 48 × 48, RGBA | Copia byte a byte del derivado C aprobado | `AE7C4D45AB431E0947808D98DBAC9A16B25766893006C063943D15F4D3277C28` |
| `favicon-192.png` | Favicon/PWA alta resolución | 192 × 192, RGBA | Escala directa desde el máster C exacto, sin regenerar | `671B7F990615FE38788FEBC6706D2F3FB5848BC70B07D93BC4876038875B51AD` |

> Para splash nativo debe usarse `splash-symbol-transparent-1024.png` con el color de fondo configurado por tema. Los PNG claro/oscuro son composiciones verificables y no deben reemplazar ese patrón si la plataforma admite fondo separado.

## Zona segura Android

- Rectángulo central del 66 %: x 174–850, y 174–850 (676 × 676 px).
- Caja estimada del símbolo en `android-foreground-1024.png`: x 204–790, y 196–820 tras retirar la sombra en el monocromo.
- Resultado: el contenido esencial queda dentro del 66 % central. La plataforma puede recortar fuera de esa zona sin cortar C, F ni las púas.

## Matriz de contraste

Los cocientes se calculan con los tokens de fondo y materiales representativos. En un logotipo fotográfico el WCAG no sustituye la inspección visual, pero sirve para detectar desaparición de bordes.

| Par | Relación | Lectura |
| --- | ---: | --- |
| Crema `#F7F5F1` / bosque `#10201B` | 15.50:1 | Excelente |
| Verde `#183E33` / crema `#F7F5F1` | 10.86:1 | Excelente |
| Terracota `#B74426` / crema `#F7F5F1` | 4.99:1 | Apta para forma grande |
| Terracota `#B74426` / bosque `#10201B` | 3.11:1 | El contorno de latón sostiene la separación; comprobar en dispositivo |
| Latón aproximado `#C9A35A` / bosque `#10201B` | 7.13:1 | Excelente |
| Latón aproximado `#C9A35A` / crema `#F7F5F1` | 2.17:1 | No basta solo; la sombra y el verde/terracota preservan el borde |
| Blanco / bosque `#10201B` | 15.50:1 | Monocromo y notificación claramente visibles |

## Checklist verificable

- [x] Máster cotejado por ruta, dimensiones y SHA-256.
- [x] Sin extracción desde lámina y sin regeneración del símbolo.
- [x] iOS 1024 × 1024 sin canal alfa.
- [x] Android foreground/background/monochrome a 1024 × 1024.
- [x] C, F y tenedor dentro de la zona segura central del 66 %.
- [x] Monocromo y notificación sin sombra flotante ni detalle de material.
- [x] Splash sin texto, con fuente transparente y pruebas claro/oscuro.
- [x] Favicon cotejado a 48 px y byte idéntico al derivado aprobado.
- [x] Favicon 192 px derivado directamente del máster C, con margen transparente y sin alfa en el borde.
- [x] Archivos abiertos visualmente después de exportar; sin recortes ni halos evidentes.
- [ ] Integración en configuración iOS/Android.
- [ ] Prueba de máscaras adaptive: círculo, squircle, rounded square y lágrima.
- [ ] Prueba de themed icon Android en fondos del sistema.
- [ ] Prueba nativa en iPhone y Android, incluida notificación real.
- [ ] Verificación del favicon en navegador claro/oscuro.

## Reproducibilidad

`export-platform.ps1` vuelve a generar los derivados exclusivamente desde el máster C exacto. Cualquier cambio de bytes exige repetir el cotejo de SHA, alfa, zona segura y revisión visual.

