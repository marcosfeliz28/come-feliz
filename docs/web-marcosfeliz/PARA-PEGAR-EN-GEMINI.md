# PARA GEMINI — web marcosfeliz.com (pega todo este texto)

Responde en español, en tablas cuando se pida. No tienes acceso a ningún repositorio: trabaja solo con lo que está en este texto.

---

# Web marcosfeliz.com · Encargo para Gemini — arquitectura y segunda opinión

Marcos te pega este texto y el plano (`PLANO-MAESTRO.md`). No tienes acceso al repositorio: trabaja sobre lo que te peguen y devuelve el resultado como texto para que Marcos lo pegue a Claude.
- **G1 Especificación técnica** de la secuencia «Una repetición» (formato de fotogramas WebP/AVIF, nombres de archivo, carga progresiva con IntersectionObserver, presupuesto de memoria, criterio de degradación con `prefers-reduced-motion`, `navigator.connection.saveData`, `deviceMemory`) y de los tokens en CSS custom properties (oscuro/claro).
- **G2 Revisión crítica** de la maqueta y textos de ChatGPT (W1 y W4) contra el plano: tabla `regla | cumple sí/no | evidencia | corrección`.
- **G3 Auditoría final** (cuando exista la versión construida): accesibilidad y rendimiento con la misma tabla.
Aceptación: cada punto de las secciones 2 a 9 del plano con veredicto y evidencia; ninguna corrección contradice la paleta, las dos familias ni el protagonista único.

---

# Web marcosfeliz.com — Plano maestro «CORALINA» (v1, 14-dic-2026)

Dirección de arte propuesta por Fable (asesor) a pedido de Marcos; Claude (cerebro) la adopta como fuente de verdad. Dominio `marcosfeliz.com`: zona activa en la cuenta de Cloudflare de Marcos. **Nada se publica sin orden de Marcos.**

## 1. Concepto
Una revista de entrenamiento con la calma de la piedra coralina dominicana, que solo se acelera cuando el cuerpo se mueve. Regla 60/40: todo lo que se lee es editorial; lo cinematográfico vive solo en el hero y en la secuencia del método. Menú móvil, formularios y footer con el MISMO acabado que el hero (requisito).

## 2. Paleta (oscuro por defecto; claro en Casos y FAQ)
| Token | Oscuro | Claro | Rol |
|---|---|---|---|
| `fondo` | Obsidiana `#0E1311` | Marfil `#F3EEE4` | Fondo |
| `superficie` | Basalto `#18201D` | Hueso `#E8E1D3` | Tarjetas, menú, formulario |
| `texto` | Marfil `#F3EEE4` | Tinta `#141A17` | Titulares y cuerpo |
| `texto-suave` | Piedra `#A9A294` | Piedra honda `#5F594D` | Metadatos, legales |
| `acento` | Latón `#C2A06A` | Bronce `#7A5A26` | CTA, cifras, foco |
| `sobre-acento` | `#0E1311` | `#F3EEE4` | Texto sobre botón de acento |
| `señal` | Arcilla `#C9704A` | Arcilla honda `#9C4A2A` | Solo errores y enlace a Come Feliz |
| `linea` | Marfil 14 % | Tinta 14 % | Divisores 1px |
Contrastes calculados ≥ 4,9:1 en todos los pares de texto. Latón siempre plano (sin gradiente, brillo ni bisel), ≤ 5 % de la pantalla.

## 3. Tipografía (Google Fonts)
Display **Fraunces** (300–400, eje óptico máx., cursiva solo para una palabra de énfasis). Texto **Hanken Grotesk** (400/500/600), cifras tabulares (si no expone `tnum`: Geist).
| Estilo | Familia | Móvil | Escritorio | Interl. | Tracking |
|---|---|---|---|---|---|
| Display XL | Fraunces 300 | 44 | 112 | 0,98 | −0,03em |
| Display L | Fraunces 300 | 34 | 72 | 1,04 | −0,02em |
| Display M | Fraunces 400 | 26 | 40 | 1,12 | −0,01em |
| Cifra | Hanken 500 tab. | 40 | 64 | 1,0 | −0,02em |
| Entradilla | Hanken 400 | 18 | 22 | 1,5 | 0 |
| Cuerpo | Hanken 400 | 16 | 17 | 1,6 | 0 |
| Interfaz | Hanken 600 | 15 | 15 | 1,2 | +0,01em |
| Etiqueta MAYÚS | Hanken 600 | 11 | 12 | 1,3 | +0,14em |
| Legal | Hanken 400 | 13 | 13 | 1,5 | +0,01em |
Cuerpo ≤ 62 caracteres por línea.

## 4. Retícula
Móvil 4 col / margen 20 / medianil 12; tablet 8 / 40 / 20; escritorio 12 / 72 / 24, máx. 1440. Asimetría obligatoria (texto en col. 2–3 ocupando 5–6; imagen 5–7, puede sangrar). Espacios: 4, 8, 12, 16, 24, 32, 48, 72, 112, 160. Entre secciones 112 móvil / 160 escritorio, con divisor 1px y etiqueta numerada (01 Método…). Radios 0 en imágenes y fichas; 999 en botones, barra y selector. Sin sombras salvo la barra.

## 5. Movimiento
| Curva | Valor | Uso | Duración |
|---|---|---|---|
| Editorial | cubic-bezier(0.16, 1, 0.3, 1) | Titulares, revelado de imágenes | 700–900 ms |
| Sprint | cubic-bezier(0.7, 0, 0.2, 1) | Menú, cambios de sección | 350–450 ms |
| Tacto | cubic-bezier(0.3, 0, 0, 1) | Presión de botones/tarjetas | 120–180 ms |
| Pulso | cubic-bezier(0.34, 1.4, 0.64, 1) | Selector de duración, cambio de precio | 280 ms |
Revelado: máscara de abajo arriba + escala 1,06→1, una vez. Titulares por líneas, desfase 70 ms, ≤ 24px. Presión: escala 0,97. Solo `transform`/`opacity`. Movimiento reducido: sin secuencia ni parallax; fundidos de 200 ms; video del hero → foto fija.

## 6. Protagonista único: secuencia de scroll «Una repetición»
Marcos de perfil haciendo una sentadilla a cámara lenta; el scroll avanza la repetición. 4 fases = 4 pasos del método: Preparación = Evaluación · Descenso = Plan (rutina y comida dominicana) · Punto bajo = Seguimiento semanal con el coach · Subida = Ajuste. Anotaciones 1px en latón, contador «01 / 04». Solo en Método, 4 alturas de pantalla. Lienzo 2D, sin WebGL. Escritorio 96 fotogramas a 1600px (≤ 3,5 MB); móvil 60 en vertical 720×1280 (≤ 1,5 MB); 12 primeros al acercarse. Degrada (movimiento reducido, ahorro de datos, ≤ 4 GB de memoria o red lenta) a 4 fotos fijas con su texto. Vidrio solo en la barra flotante y el selector 4/8/12; durante la secuencia la barra pasa a sólida. Ninguna otra sección lleva scroll fijado, 3D ni carrusel.

## 7. Secciones
- **Barra flotante:** móvil píldora inferior a 12px del borde, 56px (marca, Menú, CTA); escritorio superior con 4 anclas y CTA. El CTA de la barra aparece solo cuando el del hero sale de pantalla.
- **Hero:** 9:16 a pantalla completa en móvil, titular y CTA en el tercio inferior. Titular: «Entrena con método. Come como dominicano.» Entradilla: «Coaching en línea con Marcos Feliz y Génesis Vargas.» CTA único «Elegir mi plan» → Planes. Video 6–8 s mudo con póster; sin video, foto; sin foto, tipografía. Nunca foto de archivo.
- **Método:** secuencia + 4 fases (título 2–3 palabras, frase ≤ 18 palabras) + franja de 3 datos del servicio sin cifras inventadas. Sin rodaje: 4 bloques tipográficos numerados.
- **Casos de éxito (modo claro):** fichas antes/después 4:5 mismo encuadre, 2–3 métricas, testimonio ≤ 30 palabras, nombre de pila, plan y duración, «Los resultados son individuales». **Estado vacío obligatorio** si no hay casos con consentimiento escrito: «Los primeros casos se publican con permiso.» Nada de siluetas, cifras ni testimonios de muestra.
- **Planes (USD, a confirmar por Marcos):** Plan con coach 4/8/12 sem. 150/285/330 · Plan glúteos 128/242/280 · Reto 28 días (secado o aumento) 30 · Solo rutina 70 · Solo dieta 70. Móvil: 5 filas editoriales con selector 4/8/12; escritorio: 2 tarjetas grandes + 3 filas. Botón «Escribir por WhatsApp» con mensaje prellenado (plan y duración); el Reto usa su línea. Pie: «Precios en USD. Para mayores de 18 años. Los resultados son individuales.» Sin precio confirmado: «Precio por WhatsApp».
- **FAQ (claro):** 5 preguntas (seguimiento; condición médica → consulta a tu médico, Marcos es coach; pago; en línea; 18+). Con menos de 3 respuestas validadas no se publica.
- **CTA final:** «Empieza con una conversación.» + botón WhatsApp, sin imagen.
- **Formulario:** máx. 3 campos (nombre, objetivo en 3 opciones, plan) + casilla 18+; abre WhatsApp con el mensaje. Si falla, número y `soporte@comefeliz.app` para copiar.
- **Menú móvil:** pantalla completa obsidiana, 4 enlaces Fraunces 34px numerados en la zona del pulgar, filas 64px; foco atrapado, Escape y gesto para cerrar.
- **Footer:** «Marcos Feliz» Display L a todo el ancho; contacto, secciones, legal; enlace a Come Feliz con su logo; aviso «Marcos Feliz es coach de fitness, no médico ni nutricionista. Los resultados son individuales. Servicio para mayores de 18 años.»

## 8. Foto y video
Personas reales (Marcos, Génesis, comida dominicana real). Imagen generada solo para texturas (piedra, papel), nunca personas, cuerpos ni resultados. Luz natural lateral, fondos lisos o piedra clara, saturación baja, negros con subtono verde, grano fino, vestuario liso sin logos. Rodar en vertical 9:16 con margen para 4:5 y 16:9. Evitar neón, humo, luces de color, contrapicado, poses de flexión, espejos, «pollo con brócoli», filtros naranja/azul.
Tomas mínimas: (1) bucle del hero 6–8 s; (2) sentadilla lateral en trípode a 60/120 fps, 3 tomas; (3) retrato de Marcos; (4) retrato de Génesis; (5) los dos revisando un plan en el móvil; (6) plato dominicano cenital; (7) tres detalles (mancuerna, libreta o cinta, móvil con Come Feliz); (8) protocolo antes/después con consentimiento escrito.

## 9. Anti-patrones (revisión)
Segundo protagonista; vidrio fuera de barra/selector; latón en gradiente o > 5 %; Fraunces en negrita o mayúsculas; datos o testimonios de relleno; palabras vetadas («garantizado», «garantía», «resultados asegurados», «cura», «trata», «elimina grasa», «pierde X kilos en Y días», «médico»/«nutricionista» aplicado a Marcos); «Solo dieta» lo valida Marcos (posible «guía de alimentación»); «secado/aumento» sin prometer resultado; precios por semana solo si Marcos aprueba; secuencia que bloquea scroll o descarga todo al cargar; menú/formulario/footer con estilos por defecto; recortes que cortan cabezas; texto del hero sin velo 40–60 %; números de WhatsApp inventados o sin confirmar.

## 10. Reparto y orden
ChatGPT (textos + mensajes WhatsApp + guion de rodaje + texturas + maqueta móvil) → Gemini (especificación técnica de la secuencia y tokens + revisión crítica de la maqueta) → Nemotron (código por componente, encargos autocontenidos) → Gemini (auditoría final) → Claude integra y audita → Marcos confirma precios, números, «Solo dieta» y consentimientos, y da la orden de publicar.

## Decisiones pendientes de Marcos
1. Precios definitivos. 2. Número de WhatsApp de coaching y de retos. 3. Nombre de «Solo dieta». 4. Casos reales con consentimiento escrito (o publicar con estado vacío). 5. Rodaje de las 8 tomas (o empezar con estados tipográficos). 6. Confirmar que se publica en `marcosfeliz.com`.
