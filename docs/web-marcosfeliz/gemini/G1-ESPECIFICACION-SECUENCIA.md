# G1.1 · Secuencia «Una repetición» — especificación técnica (Gemini, limpiada por Claude)

## 1. Activos
| Parámetro | Escritorio (≥ 768 px) | Móvil (< 768 px) |
|---|---|---|
| Fotogramas | 96 (001–096) | 60 (001–060) |
| Resolución | 1600 × 900 (16:9) | 720 × 1280 (9:16) |
| Primario | AVIF (calidad ≈ 48–55) | AVIF (calidad ≈ 45–52) |
| Respaldo | WebP (≈ 72–78) | WebP (≈ 68–75) |
| Peso máximo | ≤ 3,5 MB (≈ 36 KB/fotograma) | ≤ 1,5 MB (≈ 25 KB/fotograma) |
| Degradación | 4 fotos fijas (1600 px) | 4 fotos fijas (720×1280) |
Si un lote supera el peso, bajar calidad antes de bajar fotogramas. Rutas inmutables (`Cache-Control: public, max-age=31536000, immutable`):
```
/assets/metodo/desktop/{avif,webp}/rep-d-001 … rep-d-096
/assets/metodo/mobile/{avif,webp}/rep-m-001 … rep-m-060
/assets/metodo/fallback/fase-01-preparacion, fase-02-descenso, fase-03-punto-bajo, fase-04-subida (.avif/.webp)
```
## 2. Scroll y fases
Contenedor `#metodo-secuencia` de `400vh`; lienzo `<canvas>` en `position: sticky; top: 0; height: 100svh`. Progreso `p = clamp(0, -rect.top / (rect.height - innerHeight), 1)` calculado en `requestAnimationFrame` (sin bloquear el scroll nativo).
| Fase | p | Fotogramas (esc./móv.) | Contador | Paso del método |
|---|---|---|---|---|
| 1 Preparación | 0,00–0,25 | 001–024 / 001–015 | 01 / 04 | Evaluación |
| 2 Descenso | 0,25–0,50 | 025–048 / 016–030 | 02 / 04 | Plan (rutina y comida dominicana) |
| 3 Punto bajo | 0,50–0,75 | 049–072 / 031–045 | 03 / 04 | Seguimiento semanal con el coach |
| 4 Subida | 0,75–1,00 | 073–096 / 046–060 | 04 / 04 | Ajuste |
Anotaciones: líneas de 1px en latón en un SVG superpuesto (nunca dentro del fotograma). Barra flotante: un `IntersectionObserver` sobre `#metodo-secuencia` pone `data-barra-solida="true"` mientras la secuencia está en pantalla (sin `backdrop-filter`, fondo `var(--color-fondo)`).
## 3. Carga y memoria
1. Cero descarga en `load`. Un `IntersectionObserver` con `rootMargin: "100% 0px 100% 0px"` dispara la carga una altura de pantalla antes.
2. Lote prioritario: fotogramas 001–012 (máx. 6 conexiones). Al decodificar el 001 se pinta.
3. El resto en bloques de 12 con `requestIdleCallback` (respaldo `setTimeout(fn, 16)`). Si se salta a un fotograma sin cargar, ese índice y ±3 pasan al frente; mientras tanto se mantiene el último disponible (nunca negro).
4. RAM: un fotograma decodificado pesa ancho×alto×4 (escritorio 5,76 MB; móvil 3,69 MB); los 96 serían ≈ 553 MB y los 60 ≈ 221 MB. **Obligatorio:** ventana deslizante de 16 `ImageBitmap` alrededor del índice (`[i−6, i+10]`), con `bitmap.close()` al salir de la ventana (tope ≈ 92 MB escritorio y ≈ 59 MB móvil). Liberar todo al alejarse más de 200vh.
## 4. Degradación
```js
function debeDegradarSecuencia() {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const saveData = Boolean(conn?.saveData);
  const redLenta = ['slow-2g', '2g', '3g'].includes(conn?.effectiveType);
  const pocaMemoria = typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4;
  return reducedMotion || saveData || redLenta || pocaMemoria;
}
```
| Condición | Resultado |
|---|---|
| `debeDegradarSecuencia()` | Sin `<canvas>` ni 400vh: 4 fotos fijas en flujo editorial con su texto, contador y opacidad de 200 ms. |
| Aún sin rodaje | 4 bloques tipográficos numerados (01–04), sin imágenes de archivo ni generadas. |
| Cambia `prefers-reduced-motion` | Escuchar `change`; si pasa a true, detener rAF, liberar `ImageBitmap` y pasar a las 4 fotos. |
