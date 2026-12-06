# Come Feliz · Candidata 6 · 28 pares de fotos aprobados

- Base requerida: `6c3dc7218b54c9a8ade13c8283242f2167acce00`; árbol `00dea1dc2dfb6ec44b4d9a14a4b309b2ce15b2a9`.
- Cabeza: `a9f883c7de5fdde6fe78cfd58a9d7faa499264c8`; árbol `ae5d69abbc8d258e11a8a37dbbd7217a39f2a235`.
- Ref del bundle: `refs/heads/codex/c6-sw15-media-verified`. Archivo de 29,949,215 bytes; SHA-256 `0c0db31802cf8ce1a43ca9d8ac6dfacfb1a3057b5f019cd0068fde7fd4cbe57e`.
- Se transfiere el *bundle incremental* solamente, no un segundo parche binario duplicado. Primero verifica el SHA y usa un checkout aislado con la base presente. `git bundle verify <ruta>` y `git fetch <ruta> refs/heads/codex/c6-sw15-media-verified`; coteja `git rev-parse FETCH_HEAD FETCH_HEAD^{tree}`. No reemplaces la rama activa.
- 28 fichas canónicas ES/EN, 56 fases WebP a 3504 × 2336 sin reencuadre y 28 miniaturas WebP separadas a 384 × 256. Los 56 PNG fuente pasan cotejo SHA con el inventario sellado, y los 84 WebP se verificaron y decodificaron en Windows. Los SHA por archivo están en `docs/SW15-CANDIDATA-6-FOTOS.md` dentro del bundle. Nada de Coach, rostros privados, videos ni 5 pares retenidos. Conserva las tres parejas previamente aprobadas.
- Peso de medios: 29,635,050 bytes de fotos + 275,246 bytes de miniaturas = 29,910,296 bytes. **No es el tamaño de la APK ni un aumento de rendimiento medido.** Las filas usan una miniatura, no decodifican las fotos completas. Medir instalación, arranque y una ficha offline en ZTE antes de autorizar publicación.
- QA: 116/116 en 8 suites para el commit base del paquete `ee0f5d4d` y TypeScript limpio. En la última revisión del componente real `a9f883c7` pasaron de nuevo las 2 rutas catálogo → ficha ES/EN, comprobando miniatura y los textos alternativos. No es prueba física ni APK. El enlace desde el mapa se mantiene como un parche opcional independiente. Sin push, merge o despliegue.

