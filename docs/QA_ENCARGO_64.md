# QA encargo 64

- Puntos 3 y 4 (Compartir y TalkBack en el visor de fotos, ZTE con c24): ver `docs/QA_ENCARGO_63.md`, sección «Encargo 64.3 y 64.4».

## Punto 5: memoria (C57 S, candidata-23)

Informe completo: `assets/ui/qa/encargo-64/QA_64_MEMORIA.md`.

- Con la pantalla encendida, la memoria no crece sin parar. En 50 min abriendo todas las rutas por enlace (736 enlaces), sube de 155 a 280 MB en 5 min, se queda entre 280 y 360 MB y termina en 278 MB. Activities siempre en 1.
- No hay fuga de pantallas: tras BACK, las vistas vuelven al número de Inicio.
- La peor ruta es editar-rutina (`routine-edit`), con +125 MB en 15 aperturas. Dibuja ~500–600 vistas y tarda 3–6 s en cerrarse. Con 40 aperturas pasa de 152 a 269 MB y no se estabiliza del todo. Le siguen hoy, buscar, mapa-corporal, guía y biblioteca; lo que más sube es el Native Heap.
- **Hallazgo:** con la pantalla apagada, las pantallas abiertas por enlace no se desmontan. En ejercicio, las vistas pasaron de 13 a 3184 y la memoria de 150 a 286 MB en 40 aperturas, en línea recta. Es probablemente la causa del 157→812 MB de e61. Sin confirmar en toda la app: falta una curva de 10 min con la pantalla apagada a propósito.
- Ni medido ni descartado: los cambios de tema, letra e idioma que hacía la galería de e61.
