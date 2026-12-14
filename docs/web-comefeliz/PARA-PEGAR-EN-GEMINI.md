Hola Gemini. Cambio total: la web de marcosfeliz.com queda cancelada (tu G1 con la paleta CORALINA ya no aplica, aunque tu técnica de carga progresiva y degradación sí sirve). La web nueva es la de la app Come Feliz en comefeliz.app, para vender los planes con coach. No tienes acceso al repositorio; aquí va lo esencial.

CONCEPTO «Sobremesa»: revista de mesa dominicana, secciones claras (crema) editoriales y secciones «noche» (verde casi negro) cinematográficas. Sin conmutador de tema.

PALETA: crema #F7F5F1 · papel #FFFCF7 · línea #DED6C9 · bosque #183E33 (texto) · musgo #4F5F57 · terracota #B74426 (único acento, CTA con texto papel) · noche #0F211B · brasa #E2734F (acento solo sobre noche). Funcionales: arena #EFEAE3, borde de campo #8C7F6C, niebla #A9B5AD.
TIPOGRAFÍA: Source Serif 4 variable (titulares, opsz 60; cifras tabulares) + IBM Plex Sans 400/500/600. Hero 44→104 px, título 32→64, cuerpo 16→18 (máx. 62 caracteres por línea).
RETÍCULA: 4/8/12 columnas; márgenes 20/32/48; base 4.
MOVIMIENTO: Mantel cubic-bezier(0.16,1,0.3,1) 600–800 ms; Cuchillo (0.7,0,0.2,1) 320–420 ms; Pulso (0.3,0,0,1) 120/220 ms; Asiento (0.34,1.3,0.64,1) 360 ms. Solo transform/opacity.
PROTAGONISTA: sección fijada de 4 pasos con un teléfono CSS/SVG (sin 3D) cuya pantalla cambia con el scroll: Comida (180+ alimentos) → Ejercicio (160+ ejercicios; clip mudo de la biblioteca de 600 KB máx., solo dentro del teléfono, póster con movimiento reducido) → Suplementos (512 fichas) → Retos y servicios (botón «Ver planes»). 4 capturas AVIF de 45 KB, guion ≤ 15 KB, 60 fps en Android gama media. Sin JS / movimiento reducido / ahorro de datos: 4 fichas apiladas.
SECCIONES: barra flotante · hero (foto cenital de plato dominicano, velo noche ≥ 70 %, «Come lo tuyo. Cuenta lo que importa.») · 4 áreas · método del coach (4 pasos, noche) · casos (estado vacío por defecto) · planes (tarjeta destacada con selector 4/8/12 + carta) · descarga (insignias ocultas por interruptor) · FAQ · CTA · formulario (no guarda nada; abre WhatsApp o correo) · menú móvil · footer con /privacy /terms /data /delete-account.
ESTADO DE LANZAMIENTO (por defecto): sin cifras de precio («Consultar precio»), sin número de WhatsApp («Escríbenos» → formulario → correo soporte@comefeliz.app), sin insignias de tienda, sin casos, sin retratos.

TE PIDO (G1 nuevo), en un solo documento:
1. Especificación por componente (los 14 de la lista) para alguien que no ve el código: propiedades, estados (incluido el de lanzamiento), puntos de corte 360/768/1120/1440 y teclado.
2. Esquema JSON del archivo de datos de planes y de los interruptores: precio confirmado, WhatsApp confirmado, línea de retos, tienda publicada por plataforma, consentimiento por caso, herramientas activas, contenido de planes y del método.
3. Presupuesto de rendimiento (LCP < 2,5 s en 4G, CLS < 0,05, página inicial < 1,2 MB) y verificación de si Source Serif 4 variable + cursiva + Plex Sans en subconjunto latino caben en 150 KB.
4. Lista de revisión de accesibilidad y reglas duras.
Cada componente con estados enumerados y criterios medibles; nada de suposiciones sobre el repositorio.
