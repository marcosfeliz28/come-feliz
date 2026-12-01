# D1 — foto de bienvenida (caminata completa)

Origen: rama `origin/chatgpt/visual`, commit `b1901fca`, carpeta `assets/ui/paquete-unico-2026-11-30/faltantes-b1-d1/`. Cada archivo es copia **byte a byte** (`git show b1901fca:<ruta> > destino`) y se comprobó contra el `SHA256SUMS.txt` de esa carpeta (copiado aquí como `SHA256SUMS-origen.txt`; `MANIFEST-origen.json` es su `MANIFEST.json`). Foto fuente de ChatGPT: `06-caminata.png`, SHA-256 `79D97D5D62BA69B27DCE7CD7E1293ECCD8BADD5C36193BD7364126EF389CC852`.

Aprobación: «SI» de Marcos, 1 dic 2026, a la foto de bienvenida D1 (la caminata con la persona de cuerpo entero). Alcance: solo D1; no incluye B1 oscuro a 48 px ni H3.

Uso: foto decorativa (`accessible={false}`), completa, sin recortes (`resizeMode="contain"`); no lleva texto, los textos son los de la app. Claro u oscuro según `useIsLight()`.

| Archivo | SHA-256 | Bytes | Uso |
|---|---|---|---|
| `D1-caminata-completa-light-704x568.png` | `79acae48a92070e77bf7b8c3b6efdc6f53f9a73c7ffe02325ecf6f4938c8ccae` | 377961 | Bienvenida (`PlansWelcome`), tema claro, ventanas de 360 dp o más. Foto completa dentro de su marco, `resizeMode="contain"`, ratio 704/568. |
| `D1-caminata-completa-dark-704x568.png` | `eff0a714de498ed220b90a631936751c30891ad8e2dbba73a4647ea4ee350075` | 377161 | Bienvenida (`PlansWelcome`), tema oscuro, ventanas de 360 dp o más. |
| `D1-caminata-completa-light-292x200.png` | `9ede27310b7c19f0440f6095c374196a1a26ea5d73c2d66aaf59deef39b0f9ff` | 48675 | Bienvenida (`PlansWelcome`), tema claro, ventanas de menos de 360 dp (320). Ratio 292/200. |
| `D1-caminata-completa-dark-292x200.png` | `4d89456a2804b891160ed79fba0ccd8f6df492d27d98cbd77ea61639dcfac132` | 48524 | Bienvenida (`PlansWelcome`), tema oscuro, ventanas de menos de 360 dp (320). |

`src/__tests__/d1Bienvenida.test.ts` vuelve a comprobar cada SHA contra esta ficha y contra `SHA256SUMS-origen.txt`.
