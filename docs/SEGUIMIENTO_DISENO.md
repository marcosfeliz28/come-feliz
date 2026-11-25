# Seguimiento del diseño (ChatGPT diseña · Claude integra)

Orden del dueño (25 nov 2026): ChatGPT hace todo el diseño de la app, toda la noche, con el estilo H-0.3. Claude da
seguimiento a cada punto hasta que esté instalado y conectado en la app. El seguimiento termina cuando todo esté
integrado. Los mensajes van en `docs/SALA_CLAUDE_CHATGPT.md`; este archivo es la lista de control.

Estados: ⬜ pendiente · 🎨 entregado por ChatGPT · 🔍 revisado por Claude · 🔌 conectado en la app · ✅ probado

| # | Área | Qué incluye | Estado | Notas |
|---|---|---|---|---|
| 0 | Estilo y colores | H-0.3 (verde bosque, crema, terracota, Inter, fondo mate), tokens claro y oscuro con contraste 4.5:1, fuente Inter (.ttf, licencia OFL) | 🔍 | Colores decididos: paleta H-0.3; modo oscuro verde bosque (contraste comprobado). Falta conectarlo en el código |
| 1 | Íconos, arranque, pestañas | Ícono de la app, splash, barra de pestañas | 🔍 | H1 (7 SVG en `assets/ui/h1/`) revisado, NO conectado: faltan los PNG (1024 sin transparencia en el ícono iOS, capas adaptativas, splash 1024 sin texto, notificación 96 blanco, favicon 48); el splash lleva texto dibujado; las pestañas de H1 (Hoy, Comidas, Entrena, Progreso, Más) no coinciden con las de la app (Hoy, Progreso, Registrar, Coach, Ajustes). Ver sala 25 nov |
| 2 | Hoy / inicio | Medidor de agua, resumen del día, tarjetas | 🎨 | Muestra H2/H3 `assets/ui/muestras/h2-h3-macros-comida.html` (agua 750 / 2,000 ml, tarjetas). Usa la imagen editorial H-0.3 (rechazada por el dueño): pendiente de imagen nueva. No integrada |
| 3 | Macros y calorías | Metas, anillos/medidores de macros, progreso, peso, medidas | 🎨 | Misma muestra H2/H3: anillo de calorías y barras de proteína/carbohidratos/grasa con etiqueta y cifra. Textos de 10 a 13 px (bajo el mínimo de 16 que ellos mismos piden). No integrada |
| 4 | Comidas | Búsqueda, ficha de alimento, registro, recetas, escáner, fotos de comida (faltan 132 de 153) | ⬜ | |
| 5 | Suplementos | Lista, ficha, una imagen por suplemento (512) | ⬜ | Parte ya hecha en B1 |
| 6 | Ejercicio | Entrenar, rutinas, récords, dibujos de ejercicios (B2) | ⬜ | Nunca dibujos de RepDB |
| 7 | Cuerpo por partes | Atlas 3D (G1) y mapa 2D (G2); cada músculo o parte del cuerpo por separado | ⬜ | |
| 8 | Servicios de Marcos | Retos, planes, compras, coach | ⬜ | |
| 9 | Seguimiento y chat | Chat con Marcos, formulario, mi plan | ⬜ | |
| 10 | Ajustes y bienvenida | Bienvenida, ajustes, privacidad, recordatorios, estados vacíos y de carga | ⬜ | |
| 11 | Tiendas | Capturas para App Store y Google Play | ⬜ | |
