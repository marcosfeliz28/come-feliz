# Generador único de maquetas

```bash
npm ci --prefix assets/web-comefeliz/maquetas
node assets/web-comefeliz/maquetas/generate.js --juego lanzamiento
node assets/web-comefeliz/maquetas/generate.js --juego confirmado
node assets/web-comefeliz/maquetas/verify.js
```

Sin `--juego` genera ambos. `fonts.conf` registra Source Serif 4 e IBM Plex Sans desde `../fonts/`; `font-manifest.json` fija tamaño, SHA-256, familia y estilos de cada TTF. Se conserva el variable Roman oficial de Adobe 4.005R y el render usa sus binarios estáticos oficiales Regular 400 y Semibold 600 para evitar que Fontconfig seleccione instancias ópticas distintas entre carpetas limpias. Los precios de referencia se leen de `precios-referencia.json`. `package-lock.json` fija Sharp. No depende de ImageMagick ni de fuentes instaladas en el sistema.

El hero reserva un hueco de fotografía real todavía no entregada: tercio superior más claro en 390 px y bloque derecho más claro en 1440 px. El velo oscuro queda bajo la columna de texto; ninguna figura o fotografía fue inventada.

## Prueba tipográfica

`verify.js` valida primero el manifiesto binario y las instancias de peso con `fc-scan`/`fc-match`. Genera en un directorio temporal, sin sobrescribir los PNG versionados, y exige SHA-256 idéntico para los cuatro. También cambia una familia por vez y compara píxeles decodificados de titular y cuerpo. Los porcentajes se calculan en cada ejecución; no se fijan resultados históricos. `COME_FELIZ_WRITE_CONTROLS=1` actualiza los cuatro recortes A/B versionados; las variables `COME_FELIZ_VERIFY_FONT_CASE=missing|truncated` y `COME_FELIZ_VERIFY_TAMPER=1` permiten probar los fallos negativos sin modificar el repositorio.

La aceptación exige una descarga nueva del remoto: `npm ci && node verify.js`, cuatro SHA-256 regenerados idénticos a los versionados y fallos deliberados ante fuente ausente, fuente truncada o PNG alterado.

Los cuatro PNG son borradores. No publican, integran ni activan precios, teléfonos, tiendas, chat o compras.
