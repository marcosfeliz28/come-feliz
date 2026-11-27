# Come Feliz · Producción visual y seguimiento nocturno

**Aviso de vigencia (27 nov 2026):** esta planificación conserva la instrucción inicial de Inter como historial. La dirección posterior de Marcos fija Source Serif 4 para titulares e IBM Plex Sans para UI, con la memoria de `RECORDATORIO-DIRECCION-Y-CHEQUEO.md` y el prompt maestro como referencia actual. Los estados de aprobación e integración se consultan en sus manifiestos recientes, no se infieren de esta tabla histórica.

**Alcance:** todas las rutas de Parte H y sus estados; B1, B2 y G1–G3 se verifican por separado. Marcos autorizó avanzar con el estilo del nuevo prompt. La captura que entregó fija el encuadre, Inter, jerarquía, acabado mate y detalle editorial. Dot y Claude cierran los colores; el bosque, crema y terracota son el punto de partida. No se vuelve a frenar el diseño de las otras áreas por el vaso. La integración valida la muestra y el lote antes de instalarlo.

| Lote | Entregables que deben quedar inventariados |
|---|---|
| H0 · Sistema | Referencia clara/oscura, cristal de portada y medidor en comparación, tipografía Inter, tokens, contraste, iconografía, sombra neutra y alternativa plana Android. |
| H1 · Base de la app | Ícono principal, capas adaptativas, monocromo, favicon, notificación, arranque y sus versiones fija/animada, barra de 5 pestañas con estados. |
| H2 · Hoy y bienvenida | Calorías; anillos separados de proteína, carbohidratos y grasa con etiquetas; agua +250; tarjetas día/mes/revisión/constancia/logros/hábitos, insignias, atajos y compartir; primeros pasos. |
| H3 · Comidas y macros | Diario y detalle, añadir/buscar, ficha/porción, plato, recetas, comparar, alimentos propios y guardados, copiar, escáner, cámara con consentimiento, fotos pendientes, voz, ideas, reparto de proteína y ayuno. Auditar fotos ya servidas antes de regenerar; agrupar faltantes por ingredientes/platos. |
| H4 · Cuerpo y ejercicio | Atlas 3D giratorio 360°, selección por zona, mapa 2D accesible, lista ES/EN, ficha y búsqueda por grupo, rutina y series, entreno y récords. Cotejar las 60 parejas inicio/final B2 evitando RepDB y duplicados. Ver inventario anatómico abajo. |
| H5 · Seguimiento | Metas, agua, peso, medidas, check-in, gráficas, fotos privadas, recordatorios, vacíos y estados sin carga; preservar lectura y escala real de los datos. |
| H6 · Servicios y chat | Retos y guía de 21 días, planes y servicios del coach, elegibilidad, formulario por pasos, estado del plan, chat de texto/audio, previsualización WhatsApp, niveles y código. Diseñar estados vacío/carga/error/pendiente/enviado; sin muestras de datos reales ni activar cobros. |
| H7 · Suplementos | Contar catálogo presente en la rama de Claude; matriz de las 9 categorías por ID y fichas individuales faltantes. No ocultar whey ni inventar dosis/efectos. Sin envases comerciales, marcas ni textos incrustados. |
| H8 · Ajustes | Perfil, privacidad, preferencias, diagnóstico, estados de permisos y accesibilidad. |
| H9 · Tienda | Capturas y gráfico destacado solo con app integrada y aprobada; no publicar. |

## Cuerpo: pendientes que se deben revisar zona por zona

No equivale a decir que hoy falten las 13 mallas. Abrir una fila por zona y marcar qué falta realmente: malla, vista aislada, selección 360°, zona táctil de respaldo, nombre ES/EN, consulta de ejercicios y QA. Los nombres definitivos e IDs salen del atlas y catálogo, no del render.

- [ ] Deltoides, frontal/lateral/posterior.
- [ ] Pectorales, frontal.
- [ ] Bíceps, frontal.
- [ ] Tríceps, posterior/lateral.
- [ ] Antebrazo, frontal y posterior.
- [ ] Abdomen, frontal.
- [ ] Oblicuos, lateral.
- [ ] Dorsales, posterior.
- [ ] Lumbares, posterior.
- [ ] Glúteos, posterior/lateral.
- [ ] Cuádriceps, frontal.
- [ ] Isquiotibiales, posterior.
- [ ] Pantorrillas, posterior.
 
Vista aislada y seleccionada por zona; figura neutra, fibras naturales, pantalón deportivo; no diagnóstico ni certificación clínica. Verifica que rotar no seleccione y tocar sí, y que desde la misma zona se pueda abrir el listado correcto.

## Entrega y cierre

El Estudio diseña; Dot revisa detalle, composición, coste y consistencia; Claude conecta en la app y devuelve por fila: ruta, versión integrada, estado, prueba visual, resultado iOS/Android cuando exista y siguiente acción. Mantener `pendiente → muestra → entregado → instalado → verificado`. No confundir una captura o un archivo en GitHub con integración. Revisar la sala cada 30 min y dejar hora local, evidencia y próximo bloque. Solicitar a Claude una respuesta por lote y pedirle que anote qué necesita; responder cada hallazgo al Estudio. Cierre solo con todo conectado y probado o si Marcos detiene el seguimiento.

Usar Higgsfield donde la calidad material lo amerite y economizar créditos con una muestra por familia, reuso de fuentes y lotes pequeños. HTML/SVG/texto real para UI; WebP/GLB según guía; no marcas de agua visibles, no datos de clientes ni referencias no autorizadas. Verificación en claro/oscuro, movimiento reducido, ES/EN, contraste, tamaños táctiles, peso y carga offline. No editar lógica ni publicar desde la rama visual.

## H4/B2 · Ejercicios, rutinas y videos existentes

- Verificado en ambas ramas: **122 MP4, 61 movimientos × dos variantes** bajo `assets/come-feliz/exercises/videos/`; mismos 122 blobs por SHA. Usar `docs/videos-ejercicios/inventario-122.json`, `nombres-61-es-en.json` y el registro de medios existente. No regenerar ni duplicar esos clips. No mezclar con los Reels de marcosfeliz.com.
- Flujo 1: **cuerpo 3D 360° → tocar una zona → lista de ejercicios → ficha → video**. Revisar sus 13 zonas por separado y mantener lista accesible de respaldo.
- Flujo 2: **rutina → ejercicio de la sesión → video de ese movimiento**. Mostrar ambas variantes cuando existan, con portada y reproducción manual; si falta el clip exacto, indicar disponibilidad sin emparejar por aproximación ni sustituir por otro movimiento. Conservar las ilustraciones inicio/final como respaldo ya previsto.
- El código actual muestra videos de la guía en fichas vinculadas y empaca un subconjunto por decisión previa. Claude debe comprobar la cobertura del buscador y del entrenamiento, mapear por ID y proponer cómo servir todos los videos autorizados sin engordar el paquete inicial ni cargar los 122 de golpe. Aceptación: comprobación del mapeo completo, ambos flujos, ambas variantes, móvil y estado sin conexión. La existencia de archivos no prueba reproducción ni integración.

## Criterio visual de aprobación de Marcos (25 nov)

Comparar cada área con las últimas referencias editoriales, no con los primeros bocetos. Exigir materiales naturales, iluminación de estudio, profundidad contenida y detalle legible a tamaño móvil. En el cuerpo: 3D navegable, fibras naturales, proporciones humanas y short deportivo; nada de caricatura, saturación clínica, acabado plástico brillante o estética de videojuego. En la interfaz: Inter, tipografía legible, controles accesibles y relieve solo donde ayude. Excluir el arte de agua rechazado. Registrar por área revisión de archivos, revisión visual y prueba en dispositivo como comprobaciones distintas; no marcar una pantalla aprobada por existir en HTML ni por estar conectada en código.

### Piloto opcional sin créditos: bicho muerto

El mapa de Claude registra `bicho-muerto` sin un clip propio equivalente. `bird-dog` no sustituye el movimiento: se hace en cuadrupedia y el bicho muerto se realiza boca arriba. Priorizar cualquier clip exacto autorizado que aparezca en el inventario. Si no aparece, el siguiente candidato es un solo ciclo local con el rig estándar de [MPFB](https://static.makehumancommunity.org/mpfb/docs/characters/rig.html) en [Blender 4.2 o posterior](https://static.makehumancommunity.org/mpfb/docs/getting_started.html). Los [activos gráficos centrales](https://static.makehumancommunity.org/about/license.html) son CC0; usar short deportivo verde propio o verificar y documentar la licencia del archivo de ropa por separado. No sustituir el atlas interactivo con ese personaje.

Usar el piloto previo o un video exacto de Marcos como referencia. Conservar el archivo editable y renderizar una repetición completa de cada lado desde una cámara fija, sin corte del cuerpo. Verificar que se distingan brazo y pierna contrarios, que el apoyo lumbar no se pierda, que no haya colisiones o deformación visible y que la unión del bucle no salte. Revisar el clip en móvil a tamaño real. Mantenerlo como muestra hasta aprobación individual; no hacer una tanda, gastar créditos ni tocar el código. Pendiente confirmar instalación compatible, referencia y resultado del render.
