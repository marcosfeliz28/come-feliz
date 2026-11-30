# Come Feliz - paquete de produccion A

Estado: **A - CF limpio es la identidad elegida por Marcos. C queda reemplazada y no debe integrarse.**

- Master exacto empaquetado: production/A-cf-limpio-1024.png, 1024x1024 RGBA.
- SHA-256 del master: D359E33A3241E8B28657F318D27A4D58D192F53F3B5FA11EBD67277D09A1F608.
- Forma no regenerada. Todos los derivados proceden del mismo master.
- candidate-dark-cream/ contiene una variante **pendiente de aprobacion**; no integrar.
- animation-layers/ conserva lienzo 1024x1024 y posicion final para fondo claro, fondo oscuro, C, F, sombra y brillo.
- Las capas C/F/sombra particionan el master; 06-light-glint es una capa opcional de iluminacion.
- iOS: RGB sin alfa. Android: foreground/background/monochrome. Splash: transparente, claro y oscuro. Notificacion: blanca 96. Favicon: 48 y 192.
- QA de archivo no equivale a integracion, app o telefono.

## Integracion

Claude debe ignorar y retirar cualquier intento de integrar la identidad C. Debe usar unicamente este paquete A despues de verificar SHA256SUMS.txt. La F crema para oscuro requiere una aprobacion separada de Marcos.
