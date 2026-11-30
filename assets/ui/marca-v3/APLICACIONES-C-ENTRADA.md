# Identidad C · aplicaciones de entrada V1

**Estado:** especificación editorial candidata. Marcos seleccionó la identidad C; estas tres aplicaciones aún requieren revisión. No hay nuevos PNG, integración ni publicación en este paquete.

## Fuente única y regla de montaje

- Máster seleccionado: `disenos-come-feliz/marca-v3/C-cf-tenedor.png`, 1024 × 1024, SHA-256 `92CE380BE74B0DFD07F9CFECF9D29A6F968A276F6E53F068E931DDDD05AFB021`. Derivado de control a 48 px: SHA-256 `AE7C4D45AB431E0947808D98DBAC9A16B25766893006C063943D15F4D3277C28`.
- Lámina de decisión: Library ID `libfile_fde3_f-4eec1b0e502481918e3eca4849f8a1a6_00021c7591648191a2873caeaff1ea36`; SHA-256 `41293D1950D67670C15D16342A620891034DAEA9B4FF2765B8DCB716997C23BD`.
- Geometría aprobada: C terracota envolvente, F bosque separada, tres púas cortas en el remate superior de C y latón mate. Insertar **el máster exacto** después de comparar SHA. No calcar la lámina, vectorizar por conjetura, separar letras a mano ni sustituir con los símbolos H1 anteriores.
- El máster no está disponible en este checkout. Por ello no se certifican aquí escala óptica, alfa, halos, legibilidad de las púas ni exportaciones. Las medidas siguientes son instrucciones de composición, no mediciones del PNG.
- Paleta de soporte: crema `#F7F5F1`, bosque `#183E33`, terracota `#B74426`; tema oscuro `#10201B` con tarjeta `#192C25` y texto `#F7F5F1`. Evitar brillo plástico, neón, halo y sombra fuerte. La textura y el relieve se reservan para fotografía y superficies; la interfaz sigue nítida y editable.

## 1. Arranque · dos composiciones del mismo símbolo

| Elemento | Claro | Oscuro |
| --- | --- | --- |
| Fondo nativo | Crema mate uniforme `#F7F5F1` | Bosque profundo uniforme `#10201B` |
| Marca | Máster C exacto, centrado, sin texto | Mismo máster C exacto; comprobar contraste real de F y púas antes de exportar |
| Presentación | Centro óptico dentro de la zona útil; escala inicial de composición: 180 dp de ancho en 390 y 160 dp en 320, a confirmar con el contorno real | La misma escala y posición que en claro |
| Transición | Aparición estática; la pantalla inicial cede al primer estado real de la app | Idéntica |

El arranque nativo no lleva titular, lema, fotografía, botones ni progreso ficticio. No hacer girar ni deformar la C o las púas. Si se propone más adelante una transición en código, debe preservar el marco final estático y quedar anulada con movimiento reducido. En ambos temas comprobar en dispositivo que no haya flash de fondo opuesto, recorte, borde blanco o cambio de escala brusco.

**Montaje:** usar las rutas de splash existentes que Claude confirme en su rama; conservar imagen separada por tema y `contain`. Los antiguos `splash-symbol-cream.svg` y símbolo oscuro H1 son referencias históricas, no exportaciones de C. No cambiar configuración de app desde diseño.

## 2. Bienvenida · marca discreta, fotografía editorial principal

Base existente: `assets/ui/revision-editorial-2026-11-26/bienvenida-editorial.html`, con foto aprobada `aprobados/06-caminata.png`. Mantener persona caminando en República Dominicana, rostro íntegro, rutas y opciones reales. No añadir permisos globales ni preseleccionar plan. Titular Source Serif 4; cuerpo y controles IBM Plex Sans.

| Zona a 390 × 844 | Claro | Oscuro |
| --- | --- | --- |
| Cabecera | C exacta en un cuadro máximo de 48 × 48 dp, a 20 dp del borde lateral y después del área segura superior; no sobre la fotografía | Igual, sobre panel bosque mate; verificar contorno de F antes de aprobar |
| Fotografía | Conservar proporción y foco de la foto 06, debajo de cabecera; no tapar cara ni mano con marca o texto | Misma foto, sin recoloración artificial; gradiente local solo si mejora la lectura del texto editable |
| Titular y elección | Texto real de la bienvenida bajo la foto; opciones del flujo en tarjetas editables y sin selección inicial | Misma jerarquía y orden; bordes mate finos y contraste suficiente |
| Acción | CTA del flujo real, mínimo 48 dp de alto; estado inactivo hasta que la elección lo permita | Igual; pulsación sobria y alternativa estática con movimiento reducido |

**Reflujo a 320 × 700:** margen lateral 16 dp; marca de 40–44 dp si el área superior se estrecha, nunca menos de 40 dp; el titular envuelve por palabras. Mantener foto, opciones y CTA en una columna desplazable, sin texto sobre rostro. No usar una maqueta raster como interfaz ni afirmar que el recorrido `PlansWelcome` está activo para todos: depende del flag que Claude cotejará antes de integrar.

**QA específico:** C visible a 48 y 40 dp en ambos fondos; foto 06 idéntica al original aprobado; títulos completos y controles de al menos 48 dp; foco/lector y ampliación de texto pendientes de implementación. Si el contraste de la marca sobre bosque falla, preparar una variante cromática derivada **del mismo máster verificado**, documentada y revisada por Marcos, no recolorear sin cotejo.

## 3. Tienda · icono y secuencia de capturas futuras

La identidad de tienda es la C exacta, sin lema ni minifotografía dentro del icono. El fondo claro usa crema mate; el oscuro usa bosque. No poner el logo sobre una captura de app como sustituto de un icono nativo.

| Activo de producción solicitado a Claude | Composición a partir del máster C | Comprobación pendiente |
| --- | --- | --- |
| Icono principal iOS | 1024 × 1024 RGB opaco, marca centrada sobre fondo sólido, sin transparencia ni `tRNS` | Borde, contraste, reconocimiento a 48 px y reglas vigentes de la plataforma |
| Android foreground/background/monochrome | Tres archivos de 1024 × 1024; contorno de C dentro del 66 % central; fondo separado; monocromo derivado solo del contorno comprobado | Recortes de máscara adaptativa, pérdida de F o púas, claro/oscuro |
| Splash claro/oscuro | 1024 × 1024 con símbolo solo, sin texto; transparencia donde la configuración la requiera | Fondo exacto, halo, escala y movimiento reducido en dispositivo |
| Notificación y favicon | 96 × 96 blanco transparente y 48 × 48 respectivamente, derivados del máster | Silueta identificable; si la C y F se pierden, devolver a revisión en vez de dibujar otra marca |

**Propuesta de orden para las capturas de tienda, todavía sin producir:** (1) Hoy con fotografía y dato real o ejemplo rotulado, (2) Registrar con alimento de RD y controles editables, (3) Entrenar con zona y ejercicio exactos, (4) Progreso sin datos personales, (5) Coach/Servicios según estado funcional real. Usar únicamente capturas nativas de una compilación candidata identificada, ES/EN, claro/oscuro, después de integración y visto bueno. No reconstruir pantallas en una imagen ni simular chat, compra, permiso o reproducción.

## Entrega y control editorial

1. Recuperar el máster exacto y verificar SHA-256 antes de cualquier exportación. Guardar copia inmutable y registrar cada derivado con ruta, dimensiones, modo, alfa y SHA-256.
2. Renderizar las tres aplicaciones a 320 y 390 en claro y oscuro; además, icono a 48 px y máscaras adaptativas. Inspeccionar cuatro veces: geometría de C/F/púas; naturalidad material y color; lectura/recorte; correspondencia con flujo real. Repetir con escala de texto y movimiento reducido cuando exista implementación.
3. Pedir auditoría visual independiente de los **archivos finales** y capturas nativas. Esta ficha solo pasa revisión de contrato y composición: **PASS de especificación; SIN PRUEBA visual del máster y sus exportaciones**.
4. Entregar a Claude los bytes exactos y manifiesto una vez que Marcos revise las aplicaciones. Claude conecta y valida en app/teléfono. La selección de la marca C no aprueba automáticamente estas composiciones ni los materiales de tienda.

**Referencias comprobadas:** `docs/SALA_CLAUDE_CHATGPT.md` (entrada «Identidad CF V3: Marcos elige C», 2026-11-29); `assets/ui/h1/criterios-h1-integracion.md`; `assets/ui/h9/checklist-tienda.md`; `assets/ui/revision-editorial-2026-11-26/REVISION-BIENVENIDA-PERMISOS.md`; `assets/ui/PROMPT_EDITORIAL_MAESTRO.md`. El archivo `MARCA-EN-MOVIMIENTO.md` solicitado no figura en este checkout y no se atribuye ninguna regla a él.
