# Contrato de implementación de las vistas

Root implementa `editorial.css`, `core.js`, visor y arte. Cada autor escribe solo el módulo asignado. Leer skill, prompt y recuento primero. La exportación final se delegó al diseñador `editorial_coach_services`: produce un único archivo, lo abre y solicita revisión editorial A y revisión de producto B antes de reverificar y continuar. Root produce después cada PDF por separado, con B editorial y A producto. No editar archivos de otros agentes ni `src`.

## API global

`CF.page`, `CF.state` (`ready`, `empty`, `loading`, `error` y estados específicos), `CF.lang` (`es`/`en`), `CF.theme` (`light`/`dark`), `CF.params` URLSearchParams, `CF.memory` objeto en memoria (no guardado ni red), `CF.t(es,en)`.

`CF.register('pagina', {render: ()=>html, bind: ()=>{…}})`; `CF.refresh()` vuelve a renderizar la página activa y ejecutar su bind. `CF.go(page, extraParams={})`; `CF.href(page, extraParams={})`. Guardar valores necesarios en `CF.memory` al re-renderizar, sin datos personales reales. `CF.announce(text)` región accesible.

Helpers `CF.ui`:

- `head(title, subtitle='', eyebrow='')`.
- `icon(id)` SVG 24: `plan`, `challenge`, `chat`, `arrow`, `back`, `check`, `clock`, `error`, `leaf`, `search`, `lock`, `mic`, `play`, `close`, `plus`, `settings`, `progress`, `calendar`.
- `link(label, page, className='primary', extraParams={})` → enlace `.button` con href.
- `button(label, id, className='primary', attrs='')` → botón `.button`, id y atributos dados. Bind explícito en el módulo, nada de onclick inline.
- `notice(title, text, tone='neutral')` aviso compacto `.notice`.
- `state({title,text,icon='plan',action='',tone='neutral'})` panel para vacío/carga/error; la carga es estática con texto, sin inventar peticiones para datos locales.
- `photo(src, alt, caption='', className='')` figure con img y figcaption **fuera** del área de imagen. Para Coach usar `../aprobados/24-coach-hero-consulta.png` y clase `coach-photo` (referencia válida desde v2).
- `section(title,body, className='')` sección editorial sin tarjeta obligatoria, `list(items)` lista.
- `source(label,url,consulted='' (solo fecha explícita de consulta comprobada))` enlace oficial accesible ≥48.
- `escape(text)` para entradas del usuario.

## Clases compartidas

`.stack` espacio 16, `.flow` 24, `.row` flex gap12 con `.grow`, `.split` 2 columnas, `.eyebrow`, `.muted`, `.lede`, `.badge` compacta 16, `.panel` tarjeta solo cuando necesaria, `.rule` separador. `.list-row` fila mínimo72, `.list-icon` 32, `.row-end` indicador. `.identity` y `.avatar` iniciales. `.button.primary`, `.button.accent`, `.button.secondary`, `.button.quiet`, `.button.icon-button` (≥48) y disabled/aria-busy/focus. `.field` label con input/textarea, `.choice` label de radio/checkbox con control propio y texto, `.choices` espacio8, `.segmented` grupo 2 columnas, `.price` cifra tabular, `.meta` 16. `.timeline`, `.step`, `.step-marker`, `.current`, `.done`. `.source-link`. `.photo`, `.photo-media`, `.photo figcaption`. `.chat-log`, `.message`, `.message.mine`, `.composer`, `.empty-state`, `.skeleton`, `.grid-categories`, `.category-tile`, `.category-thumb`. `.details-row` details/summary. `.helper`, `.field-error`, `.review-row`.

Todo texto visible ≥16. No style inline salvo barra de progreso relativa o una necesidad documentada. No fabricar retrato, aval, autoridad, resultados ni fecha de revisión médica. Una fecha de consulta de fuente es distinta. El visor externo informa el estado de diseño candidato. Dentro de la pantalla, los estados ficticios de cuenta, conversación, seguimiento y cuestionario conservan un rótulo de ejemplo para no presentarse como datos reales; los mensajes de función no disponible y Vista previa de servicios se mantienen sin duplicaciones. No usar un gran marcador de producción como sustituto de contenido.

## Páginas y archivo único por agente

`coach-services.js`: `coach`, `servicios`, `reto`, `plan`, `seguimiento`.
`forms-chat.js`: `elegibilidad`, `formulario` (8 preguntas + resumen/confirmación/enviado de muestra), `chat` (conversación, vacío, carga, error al cargar/enviar, sin cuenta/off/mic bloqueado, audio explícitamente no grabado).
`supplements.js`: `categorias`, `spirulina`, `valeriana` (sin foto). Nueve imágenes `art/{proteinas,aminoacidos,vitaminas,minerales,acidos-grasos,rendimiento,plantas,probioticos,otros}-384.webp` nominales; se usa el derivado `-1024.webp` al ampliar texto para mantener resolución a DPR 2; detalle de Espirulina `../../../supplements/webp/spirulina.webp`. El arte lo prepara root.

La maqueta no compra, envía, abre WhatsApp ni solicita permisos. Las acciones de demostración declaran su simulación al activarse; no suplantar llamadas reales ni mostrar confirmaciones de servidor. `FEATURES.chat=false` en app; el visor selecciona escenarios futuros sin cambiarlo. Aprobación visual y evaluación de datos por Marcos al final.

## Navegación y datos de suplementos

En este prototipo, la cabecera de Catálogo muestra solo la marca: se retiró un falso retorno estático. Su origen en Progreso se informa en el visor y en el mapa de rutas. La integración debe conservar el regreso nativo real de la app; Progreso queda fuera de este alcance. El índice local conserva 512 IDs y nueve conteos. Solo Espirulina y Valeriana tienen ficha modelada, con cantidades estudiadas copiadas literalmente del catálogo y su fuente oficial; no equivalen a recomendación individual. Los datos y las dosis de `src` permanecen intactos.

La navegación inferior conservada en Coach es referencia visual de las pestañas de la app; sus destinos externos no se ejecutan en esta muestra. El visor y el informe delimitan las once vistas operativas locales.
