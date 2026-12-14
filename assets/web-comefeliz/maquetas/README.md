# Generador único de maquetas

```bash
node assets/web-comefeliz/maquetas/generate.js --juego lanzamiento
node assets/web-comefeliz/maquetas/generate.js --juego confirmado
node assets/web-comefeliz/maquetas/verify.js
```

Sin `--juego` genera ambos. Las fuentes se leen por rutas relativas desde `../fonts/`; los precios de referencia se leen de `precios-referencia.json`. No depende de `/tmp`.

## Prueba tipográfica

El generador declara Source Serif 4 para `.s` e IBM Plex Sans variable para `.p`, con pesos 400 y 600. `verify.js` comprueba que ambos archivos existen, regenera los cuatro PNG, verifica sus anchos y confirma que una muestra rasterizada con las fuentes versionadas difiere de la tipografía de reserva. Resultado observado en esta entrega: PASA.

Los cuatro PNG son borradores. No publican, integran ni activan precios, teléfonos, tiendas, chat o compras.
