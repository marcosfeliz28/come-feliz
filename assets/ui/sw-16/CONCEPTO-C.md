# SW-16 · Propuesta C: cinco destinos y páginas de área

Estado: **candidata para comparar; no elegida ni implementada**. Responde a la consulta de Marcos sobre si la navegación se siente cargada y sobre abrir cada destino como un área con controles propios.

## Idea

- Una sola barra inferior fija con cinco destinos: **Macros · Ejercicios · Inicio · Planes · Coach**.
- **Inicio** ocupa el centro y siempre vuelve a la pantalla inicial. No cambia de significado según dónde esté la persona; mantiene un aspecto constante de acceso global y no significa que la sección Inicio sea la vista actual cuando se está en Macros.
- Una página interna usa **Atrás**, arriba a la izquierda, para regresar al nivel anterior. Así “atrás” y “comienzo” son acciones distintas y predecibles.
- Al entrar en un área se muestran solo sus páginas internas, dentro del contenido. Cada opción abre una página breve propia; no se agrega una segunda barra fija.
- **Ajustes** se mantiene en el engranaje de la cabecera.

## Reparto candidato

| Destino principal | Páginas/acciones internas candidatas |
| --- | --- |
| Macros | Resumen · Comidas · Agua y hábitos · Progreso |
| Ejercicios | Inicio · Rutinas · Mapa · Historial |
| Inicio (centro) | Resumen general · acción Registrar · accesos recientes |
| Planes | Retos · A medida · Mis planes |
| Coach | Coach · Servicios · Mi resumen |
| Ajustes (cabecera) | Preferencias y controles de cuenta |

Registrar deja de ser un destino global independiente en C: sería una acción disponible en Inicio y en Comidas. Esta es una decisión de arquitectura del concepto que Marcos tendría que aceptar antes de implementarla. Los nombres de secciones son candidatos; el reparto debe cotejarse con rutas y controles actuales de la app al pasar a implementación.

## Lámina

El render muestra dos ejemplos del flujo Macros: la selección de sus páginas y la página interna Comidas. Sirve para explicar niveles, el control Atrás y el Inicio central persistente. No afirma representar todas las rutas, estados, contenido de producción, interacción funcional, ni el destino de impresión.

- Generador editable: [`render_concept_c.py`](./render_concept_c.py)
- Exportaciones: `renders/sw16-c-{light|dark}-{360|394}.png`
- Origen: composición de revisión con Python/Pillow, Source Serif 4, IBM Plex Sans e iconos WebP locales aprobados. No son capturas de navegador, app ni teléfono.
- Resoluciones: 1640×2112 (360 dp); 1776×2160 (394 dp). Se renderizaron individualmente en escala 2×.
- Controles de área de 62 dp; barra inferior de 74 dp; destinos globales con áreas de 72 dp (360) o 78,8 dp (394); botones visibles de Atrás/Ajustes de 48 dp; etiquetas de navegación y texto de control de 16 dp o más. Medidas del dibujo, no resultado de instrumentación de la app.

## Registro de lectura editorial antes de las exportaciones

Skill y prompts leídos antes de generar cada render, en sesiones individuales; hashes de las fuentes consultadas:

- `.agents/skills/come-feliz-editorial/SKILL.md`: `7b6b94e93618bb39418f50075d05e41ec3722463bedd81669ae7e7b57e985cab`
- `assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md`: `f49e0ed8f34392449c7c4f9eba13aa482003d4d8489a69552d1e267e728e0456`
- `assets/ui/PROMPT_EDITORIAL_MAESTRO.md`: `c358f09f31067112df9093ad9132f8e30033f04538be0b4d33b107ea2967666a`
- `assets/ui/COME-FELIZ-IMAGE-AUDIT.md`: `5fa85dd3a706d97685b9899e52c647a6c670c61965d11debb2972454796c9702`
- `assets/ui/revision-editorial-2026-11-26/sesion-2-v2/PROMPT-POR-PIEZA.md`: `fb083c44a01e53e93c7216ec7d5b116c1abae45277eb4d98e7c83ca1433b6195`

## Hashes y revisiones por archivo

| Archivo | SHA-256 | Autor técnico | Editorial independiente | Producto independiente |
| --- | --- | --- | --- | --- |
| `renders/sw16-c-light-360.png` | `36933500afec1c20a948c9c527418c0d74a97b9743b7ba3ffca8ceeb16b9e46f` | PASS · ChatGPT · sesión 2 · PNG | PASS · `/root/sw16_c_editorial` · PNG | PASS · `/root/sw16_c_product` · PNG |
| `renders/sw16-c-light-394.png` | `e2a1166003b8ad61e25a558d3c148f9911bb91e59511a0d0e5baea27494162d7` | PASS · ChatGPT · sesión 2 · PNG | PASS · `/root/sw16_c_editorial` · PNG | PASS · `/root/sw16_c_product` · PNG |
| `renders/sw16-c-dark-360.png` | `874d01973d9f2d07adf186c2774998277cca81e1cd7629b6f275b22a46f9aef1` | PASS · ChatGPT · sesión 2 · PNG | PASS · `/root/sw16_c_editorial` · PNG | PASS · `/root/sw16_c_product` · PNG |
| `renders/sw16-c-dark-394.png` | `5c4f3378b58ef2f63566ac53103a7ac642a70dccd7b1d7aa85747963288abfb7` | PASS · ChatGPT · sesión 2 · PNG | PASS · `/root/sw16_c_editorial` · PNG | PASS · `/root/sw16_c_product` · PNG |

El triple chequeo está cerrado por archivo sobre estos SHA: autor técnico, revisor editorial independiente y revisor de producto independiente. Las dos revisiones externas iniciales marcaron REVISAR porque el CTA «Añadir comida» estaba repetido; el autor lo eliminó de la segunda lista y mantuvo un único botón principal. Los tres pases reabrieron los hashes finales y confirmaron PASS. También se corrigieron glifos de estado y se hicieron visibles los objetivos de 48 dp antes del cierre. No heredar dictámenes de versiones anteriores.

## Límites y pendientes

- No cambia `src/` ni integra rutas; falta cotejar cada destino y página interna con la implementación de Claude.
- No se han comprobado lectura dinámica, teclado, desplazamiento, lector de pantalla, foco, gestos, iOS/Android ni teléfono físico. El agente de producto recomienda que en app el marcador de sección actual sea exclusivo; Inicio debe conservar su apariencia de acceso global sin parecer la sección seleccionada mientras la vista activa sea Macros.
- Las cuatro capturas no incluyen la pantalla Inicio; la función del botón central queda explicada en la lámina y esta especificación.
- Pendiente: Marcos compara C con A y B7. Si elige C, concretar con Claude qué rutas internas se conservan y preparar la especificación de implementación.
