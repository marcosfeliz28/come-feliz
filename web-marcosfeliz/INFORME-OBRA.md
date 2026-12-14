# Informe de obra · esqueleto (14-dic-2026)

Archivos: `tokens.css`, `estilos.css`, `index.html`, `sitio.js`, `img/come-feliz-192.png` (logo de la app, para el footer). Capturas en `capturas/` (`ANCHO-oscuro|claro[-rm]-completa.png` y `-menu.png`).

## Comprobaciones (Playwright/Chromium, 360, 390 y 1440 px; oscuro y claro; con y sin movimiento reducido)
| Criterio | Resultado |
|---|---|
| Desplazamiento horizontal | Ninguno (scrollWidth = clientWidth en las 12 combinaciones) |
| Áreas táctiles ≥ 48 px | 0 elementos menores (tras corregir enlace «saltar» y enlaces del footer) |
| `backdrop-filter` | 2 reglas: `.barra` y `.selector` |
| Hex / `cubic-bezier` fuera de `tokens.css` | 0 |
| WebGL | 0 |
| Palabras vetadas | 0 coincidencias en HTML/CSS/JS |
| Menú móvil | foco entra y queda atrapado, Escape cierra (360 y 390) |
| Errores de consola | 0 (las fuentes de Google no cargan en este entorno sin red; se ve el respaldo serif/sans) |
| Contrastes (calculados) | texto/fondo ≥ 5,27 en oscuro y ≥ 5,47 en claro; señal sobre superficie 4,67 (oscuro) y 4,71 (claro); sobre-acento/acento 7,62 y 5,47 |

## No verificado
- Lighthouse, LCP y CLS (sin Fraunces/Hanken reales ni red). Pendiente al tener la página con fuentes.
- Aspecto con las fuentes reales: las capturas usan tipos de respaldo.
- Modo claro de Casos y FAQ: probado; el resto de la página sigue el esquema del sistema (el plano fija oscuro por defecto: hoy el claro se activa con `prefers-color-scheme: light`; decidir si se quiere forzar oscuro).

## Decisiones provisionales (a confirmar)
- Textos del esqueleto son provisionales (`data-clave`) hasta W1 de ChatGPT; los mensajes de WhatsApp, hasta W2.
- Precios en el código con `preciosConfirmados:false`: se muestra «Precio por WhatsApp». Números de WhatsApp `null`: botones desactivados («Número por confirmar»).
- FAQ oculta (0 de 3 respuestas validadas). Casos en estado vacío.
- `<meta robots noindex>` puesto a propósito. Nada publicado.
- Pie: enlace a `https://comefeliz.app` (dominio ya usado por el proyecto; confirmar).
- Sin hero video/foto, sin secuencia «Una repetición» (N11): hay hueco comentado en Método.
