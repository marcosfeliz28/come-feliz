# Generador único de maquetas

```bash
npm ci --prefix assets/web-comefeliz/maquetas
node assets/web-comefeliz/maquetas/generate.js --juego lanzamiento
node assets/web-comefeliz/maquetas/generate.js --juego confirmado
node assets/web-comefeliz/maquetas/verify.js
```

Sin `--juego` genera ambos. `fonts.conf` registra Source Serif 4 e IBM Plex Sans desde `../fonts/`; los precios de referencia se leen de `precios-referencia.json`. `package-lock.json` fija Sharp. No depende de ImageMagick ni de fuentes instaladas en el sistema.

## Prueba tipográfica

`verify.js` abre procesos nuevos de `fc-match` y comprueba que Source Serif 4 (400/600) e IBM Plex Sans (400/500/600) resuelvan a los dos TTF versionados. Luego cambia una sola familia por vez, decodifica los recortes del titular y del cuerpo del PNG real y compara píxeles: 16,408 % de cambio en el titular serif y 16,080 % en el cuerpo sans; los dos recortes de control no objetivo cambian 0 %. Guarda los pares A/B en `controles/`. Dos pruebas negativas separadas exigen que el generador falle si falta cualquiera de los TTF. No usa ImageMagick.

Prueba de copia limpia ejecutada: `npm ci && node verify.js`; los cuatro PNG resultaron idénticos byte a byte a los versionados.

Los cuatro PNG son borradores. No publican, integran ni activan precios, teléfonos, tiendas, chat o compras.
