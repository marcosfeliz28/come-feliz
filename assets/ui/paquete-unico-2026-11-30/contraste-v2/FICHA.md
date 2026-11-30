# Contraste V2 — recursos para prueba en teléfono

Origen: rama `origin/chatgpt/visual`, commit `09e3b60fe582faf4a86fae7f678b2a630287479e`, carpeta `assets/ui/qa/encargo19-contraste-candidatos-v2-2026-11-30/`. Cada archivo es copia **byte a byte** (`git show <commit>:<ruta> > destino`) y se comprobó contra el `SHA256SUMS.txt` del paquete (copiado aquí como `SHA256SUMS-origen.txt`; `MANIFEST-origen.json` es su `MANIFEST.json`). `src/__tests__/paqueteUnico.test.ts` lo vuelve a comprobar.

Aprobación: Dot → Claude, `docs/SALA_CLAUDE_CHATGPT.md`, «Marcos aprobó los cuatro iconos V2 para prueba en teléfono (16:10 AST)»: Marcos respondió «Perfecto! Aprobadas todas» a la lámina antes/después (SHA-256 `2B07825C36575F54F9795E7E30A1ADD1660D7D37F9F488CFFFF012C420702BD8`). Alcance: **solo contraste V2, para prueba en teléfono**; no es producción, ni D1, B1 oscuro o H3.

Solo se sustituye la variante aprobada de cada pieza; las demás variantes (alimento claro, receta oscura, semáforo claro, diagnóstico claro) siguen siendo las del paquete único.

Densidades: el paquete trae 44/56 px y 168 px, todos del mismo máster V2 (no hay 88/112/132). El archivo `x.png` es el tamaño aprobado (1x) y `x@3x.png` el derivado de 168 px del paquete; Metro elige solo entre ambos y en pantallas 2x toma el de 168 reducido, nunca se amplía el pequeño. No se generó ningún derivado.

| Archivo | Origen en el paquete | SHA-256 (aprobado/derivado) | Bytes | Px | Uso |
|---|---|---|---|---|---|
| `crear-alimento-dark-v2.png` | `candidatos/crear-alimento-dark-v2-44px.png` | `fdce4abf5b7de63b75a392d24c0289db8c0e8ca0c3f176514eaf29057b86166d` | 2446 | 44 | Registrar, chip «Crear alimento», tema oscuro, 44 dp, 1x |
| `crear-alimento-dark-v2@3x.png` | `candidatos/crear-alimento-dark-v2-168px.png` | `d4b7b062a0ad3eed2051a805886f68f0f004ff45a18e3e493f8968c2b5451e09` | 24639 | 168 | Registrar, «Crear alimento», oscuro, 44 dp, alta densidad (derivado del paquete) |
| `crear-receta-light-v2.png` | `candidatos/crear-receta-light-v2-44px.png` | `72c797cff4d350bfd6df017e17c6f4fe762e94bf9b6f4e96e56f10ca91bc7a45` | 2282 | 44 | Registrar, chip «Crear receta», tema claro, 44 dp, 1x |
| `crear-receta-light-v2@3x.png` | `candidatos/crear-receta-light-v2-168px.png` | `d2d6e66705104cd3b6feb0bc9898e645ce8ee309ec2438223a2dd8173a7d84e2` | 26993 | 168 | Registrar, «Crear receta», claro, 44 dp, alta densidad (derivado del paquete) |
| `semaforo-dark-v2.png` | `candidatos/semaforo-dark-v2-56px.png` | `9bc1b819c606c04deff71bb1f552dff17308b359edc8ebaec9901078d99e531a` | 3893 | 56 | Ajustes, fila «Semáforo», oscuro, 56 dp, 1x. Nunca a 44 dp |
| `semaforo-dark-v2@3x.png` | `candidatos/semaforo-dark-v2-168px.png` | `4259ec881a233473aedef763fc2435080c5fb90ad9ffa7ac51bf2a0a436ae925` | 23694 | 168 | Ajustes, «Semáforo», oscuro, 56 dp, alta densidad (derivado del paquete) |
| `diagnostico-dark-v2.png` | `candidatos/diagnostico-dark-v2-56px.png` | `f8d00c1b481a177f99340efe3af67d60d88c3fec75e7d2051e346ec6be9259ee` | 4063 | 56 | Ajustes, filas de Diagnóstico, oscuro, 56 dp, 1x |
| `diagnostico-dark-v2@3x.png` | `candidatos/diagnostico-dark-v2-168px.png` | `8b6a08fb36622db701f60970d29a2754e0bd60291113d8f19afef88f9aa7d75a` | 29100 | 168 | Ajustes, Diagnóstico, oscuro, 56 dp, alta densidad (derivado del paquete) |

Notas de uso: Crear alimento y Crear receta se pintan a 44 dp (chips de Registrar); Semáforo y Diagnóstico a 56 dp con `resizeMode: 'contain'` (`LeadCell` y `DecorImage` de `src/components/ui.tsx`). El Semáforo V2 no se aprobó a 44 dp y no se usa a ese tamaño. Selección de variante: `useIsLight()` en `src/components/paqueteUnico.ts` (`usePaqueteThemed`, `crearChipObjects`).
