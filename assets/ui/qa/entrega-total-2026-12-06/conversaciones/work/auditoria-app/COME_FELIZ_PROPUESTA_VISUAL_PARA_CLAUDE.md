# Come Feliz: revisión visual y propuesta V2 para Claude

Fecha: 1 de octubre de 2026. Insumos: seis PNG y sus HTML del archivo `come-feliz-bocetos.zip`. Alcance: revisión de estos bocetos y prototipo visual; no se inspeccionó el código actual de la app ni se implementaron pantallas React Native.

## Resolución

La claridad de los bocetos originales es una buena base. Mi valoración de diseño es que les falta una identidad visual más reconocible y una jerarquía consistente: demasiadas tarjetas tienen el mismo borde, fondo y tamaño; las propuestas de comida se leen como una lista de datos; las pantallas avanzadas cambian demasiado el inicio. No hay investigación con usuarios que permita afirmar que este rediseño mejora ventas o retención.

Mantener naranja y fondo crema. Proponer un estilo editorial cálido: números claros, títulos con personalidad, superficies limpias, contraste oscuro, fotografías de comida apropiadas y menos bloques equivalentes. La app debe seguir siendo fácil de registrar aunque su presentación tenga más carácter.

Entregables: seis HTML nuevos con estilos y componentes compartidos, una galería `index.html`, acciones de demostración, un concepto visual de Hoy y Sugerencias generado con IA y esta especificación. El concepto generado con IA expresa una dirección fotográfica; el HTML usa una ilustración vectorial local y decorativa para funcionar sin internet. La imagen de IA puede presentar diferencias tipográficas respecto al prototipo: no es una especificación exacta de píxeles ni de cantidades.

## 1. Problemas reales de los bocetos

| Severidad | Ubicación | Problema | Por qué importa | Corrección |
| --- | --- | --- | --- | --- |
| Alto | Los seis HTML originales, contenedor principal | Ancho fijo 390 px, alto fijo 844 px y overflow hidden. | En otras pantallas o con texto grande se recorta información. No prueba un fallo de la app nativa, solo de estos HTML. | Diseñar contenido desplazable, altura flexible, áreas seguras y navegación que no tape el último control. |
| Medio | #3, botones Cena/Merienda | min-height de 40 px pese a exigir al menos 44 en las instrucciones del ZIP. | El boceto no cumple su propio mínimo. | Usar mínimo de proyecto 48 unidades en React Native y comprobar objetivos táctiles reales. |
| Alto | #6, peso y fecha estimada | 78,1 kg a 72 kg con descenso de 0,3 kg/semana no coincide con mediados de enero/principios de febrero desde 1 de octubre. | La fecha se presenta como resultado del cálculo. | Diferencia 6,1 kg / 0,3 = 20,33 semanas; unos 142 días: alrededor de 20 de febrero de 2027 bajo ritmo constante. Es extrapolación matemática, no pronóstico clínico. Eliminar fecha hasta validar cálculo e incertidumbre. |
| Alto | #4, nota 72/100 | No se aporta fórmula que justifique 72 ni cobertura de datos. | Da impresión de una evaluación nutricional validada. | Mostrar hechos/hábitos. Mantener el score como propuesta pendiente de criterios aprobados, no inventar otro número. |
| Medio | #4, colores de alimentos | Clasifica huevo/ensalada/aguacate como verde y pollo/arroz/habichuelas como amarillo sin criterios visibles. | Un color puede interpretarse como juicio universal. | Explicar medida concreta si se conserva. Evitar bueno/malo y color como única señal. |
| Medio | #2, sectores del plato | Son porcentajes por peso según el propio texto, no porcentajes de calorías ni macros. | El gráfico se puede interpretar erróneamente. | Titular “Composición por peso registrado”, etiquetar metodología y tratar platos mixtos. No presentar como plato ideal universal. |
| Medio | #2, consejo “98 kcal menos” | No se aportan ingredientes/gramos del reemplazo que permitan comprobar la cifra. | Precisión aparente sin cálculo verificable. | No trasladar esa cifra al diseño nuevo; calcular solo con cantidades y datos reales validados. |
| Medio | #3, tarjetas de sugerencia | Botón + anota directamente una porción no confirmada. | “Una pechuga” o “un cucharón” no determina un peso uniforme. | Ver detalle, revisar cantidad/preparación y después guardar. |
| Medio | #1 y #5 | Cambian estructura y valores de ejemplo entre Sencillo/Avanzado. | La comparación no demuestra paridad al cambiar modo. | Usar la misma fuente de datos y el mismo resumen; agregar herramientas debajo. En el prototipo se reutiliza el resumen de #1. |

La suma semanal del original usa valores aproximados: 11.550 - 6.760 = 4.790 kcal; /3 = 1.596,67, redondeadas a unas 1.600. No es un defecto demostrado por sí mismo; mostrar el redondeo si se usa esa propuesta. No deducir seguridad nutricional de esta aritmética.

## 2. Cambios por pantalla

### 1. Hoy, modo Sencillo

1. **Alta:** un resumen dominante, cifra principal y botón “Registrar comida” inmediatamente después. Reducir competencia entre anillo, consejo y tarjetas. El número disponible debe mostrar también registrado/meta; puede ocultarse por preferencia si procede.
2. **Alta:** filas de comida con nombre, porción resumida y kcal; miniatura decorativa opcional. Mantener “Copiar otra comida” y comidas guardadas en el flujo. Acción del plato abre su detalle, no un destino incorrecto.
3. **Media:** tarjeta “¿Qué como ahora?” con imagen y frase local moderada. Sin prometer que una opción sea óptima ni condicionar todo a eliminar carbohidratos.
4. **Media:** agua compacta con botón claro y deshacer. “12 días registrando” expresa constancia sin felicitar por comer poco.
5. **Media:** consejo del coach bajo demanda o contextual, sin ocupar siempre el mismo espacio que la tarea principal.

### 2. Plato Come Feliz

1. **Alta:** foto aportada por el usuario o imagen del plato reconociblemente ilustrativa, con cantidades editables debajo. Una foto de catálogo no mide la porción real.
2. **Alta:** lista de alimentos con medida y preparación; cada fila permite editar. Mostrar gramos y medidas caseras cuando exista conversión específica.
3. **Alta:** si se conserva el gráfico, distinguir porcentaje por peso, total kcal y gramos de macros. Explicar cómo se clasifican moro, sancocho y otras recetas mixtas. El HTML nuevo prioriza ingredientes, no conserva el gráfico como afirmación nutricional.
4. **Media:** consejo opcional con criterio y objetivo, sin prescribir menos arroz para cualquier persona. Un cálculo de sustitución requiere receta y gramos.

### 3. ¿Qué como ahora?

1. **Alta:** imagen principal del plato, nombre corto y descripción completa en detalle. “Ver y ajustar porción” como acción inicial.
2. **Alta:** filtros que respondan a preferencias, alergias y disponibilidad; no inventar filtros funcionales en el backend a partir del prototipo.
3. **Media:** resumen de kcal compacto; macros restantes como detalle expandible. Usar un mensaje neutral cuando una meta se supera, sin regaño ni restricción automática.
4. **Media:** conservar alternativa “Buscar otro alimento”, estados vacíos y funcionamiento sin foto. El catálogo local debe funcionar offline; la fotografía es opcional.

### 4. Nota, semáforo e insignias → propuesta “Tu constancia”

1. **Alta:** reemplazo propuesto del 72/100 arbitrario por hábitos observables; no eliminar definitivamente el score del backlog sin decisión del propietario.
2. **Alta:** evitar un ranking moral de alimentos. Cualquier indicador futuro debe decir qué mide, sus datos y sus límites.
3. **Media:** logros con icono y texto, por registro/constancia; permitir ocultarlos. No premiar bajar más peso, comer menos o compensar.
4. **Media:** distinguir registro completo de buena alimentación. Marcar completo sirve para calidad de datos, no para certificar una dieta.

### 5. Hoy, modo Avanzado

1. **Alta:** mismo encabezado, datos y acción principal que Sencillo. Cambiar modo amplía información y conserva el diario.
2. **Alta:** herramientas configurables debajo: proteína por comida, semana y otras activadas por el usuario. No mostrar ayuno como obligación predeterminada.
3. **Media:** gráfico semanal con diferencia explícita entre registrado/propuesto y leyenda textual. Evitar “te toca compensar” por un día de mayor consumo.
4. **Media:** detalles plegables con accesibilidad, nunca introducir todas las herramientas en el primer vistazo.

### 6. Revisión semanal

1. **Alta:** tendencia separada de pesajes reales, intervalo estimado y explicación breve de datos usados. En el HTML la curva es ilustrativa y así se declara; sustituir por serie real antes de producción.
2. **Alta:** propuesta de meta revisable, estado de datos insuficientes, motivo y posibilidad de mantener/deshacer. Respetar metas del coach/manual según precedencia definida.
3. **Alta:** corregir cálculo de fecha y mostrar incertidumbre; el prototipo elimina la fecha inconsistente.
4. **Media:** valores auxiliares detrás de “¿De dónde sale?”, manteniendo información suficiente para decidir. No activar algoritmo porque el diseño incluya sus botones.

## 3. Los cinco cambios con mayor impacto esperado

1. Una acción principal visible y un resumen dominante por pantalla.
2. Descubrimiento de comidas con imágenes apropiadas y confirmación de porciones.
3. Identidad consistente y componentes compartidos entre modos.
4. Tipografía, contraste, scroll y objetivos táctiles que soporten accesibilidad.
5. Información explicable: sin score arbitrario, fecha incorrecta ni guardar porciones a ciegas.

“Impacto” es una prioridad de diseño, no una mejora de conversión demostrada. Probar con usuarios si pueden registrar/repetir una comida, revisar una sugerencia y mantener una meta sin ayuda.

## 4. Sistema visual propuesto

| Token | Valor orientativo | Uso |
| --- | --- | --- |
| Fondo | #FAF6EF | Crema cálido sin textura detrás del texto. |
| Superficie | #FFFFFF | Tarjetas y paneles. |
| Texto | #272B25 | Títulos, cifras y contenido. |
| Texto secundario | #63685E | Descripciones legibles; medir en su fondo real. |
| Naranja principal | #B4431F | Acciones y estado activo; blanco encima comprobado en prototipo. |
| Naranja claro | #F8E8DC | Invitaciones y propuesta de meta. |
| Salvia | #47664D | Hábitos y macro de ejemplo, con etiqueta. |
| Azul | #416780 | Agua y macro de ejemplo, con etiqueta. |
| Ocre | #8C621F | Macro de ejemplo, sin señal de culpa. |
| Borde | #E8E4DC | Separación suave, no única señal de un control. |
| Espaciado | 4, 8, 12, 16, 20, 24, 32 | Ritmo consistente, menos variaciones sueltas. |
| Radio | 24 tarjeta, 16 botón, 12 control | Jerarquía de superficies. |

Tamaño orientativo en React Native: texto principal 16, secundario 14, títulos 28-32, cifra dominante 44-48. En prototipo aparecen etiquetas de 11-13 para explorar densidad: antes de producción subir las que contienen información necesaria a un mínimo de proyecto legible y probar escalado real. Nunca reducir fuente automáticamente para forzar una pantalla.

El concepto de IA explora títulos editoriales con serif; es una alternativa de marca, no un cambio automático del logotipo. En el prototipo se usa una sans local para independencia de internet. Claude debe presentar comparación breve si propone tipografía distinta a la existente, usar fuentes con licencia comprobada y limitar pesos cargados. No convertir texto importante en imagen.

Fotos: optimizadas, acorde al alimento/ingredientes y con derechos de uso. Las imágenes generadas son ilustrativas; no fingir que son fotos de una comida registrada ni usarlas para calcular macros. Permitir fallback sin imagen. Evitar descargar fotos de terceros solo por apariencia.

## 5. Instrucciones concretas de implementación para Claude

1. Leer código real, instrucciones del repositorio y componentes existentes. No rehacer navegación, autenticación, compras ni cálculos como parte de este cambio visual.
2. Traducir patrones a componentes React Native compartidos: Screen, DailySummary, MacroProgress, PrimaryAction, MealRow, SuggestionCard, PortionReview, HabitCard, TrendCard y GoalProposal. Reutilizar las bibliotecas instaladas antes de añadir dependencias.
3. El HTML es un prototipo de interacción y referencia visual; no integrarlo como WebView ni copiar CSS/DOM como si fueran componentes nativos.
4. Contenido desplazable y áreas seguras; listas virtualizadas cuando el volumen lo justifique. Botones con texto y estados: cargando, desactivado, error y éxito. No inventar actualización de backend por un toast.
5. Todas las cifras proceden de datos del usuario y catálogo verificado. Valores del prototipo son ejemplos originales; no convertirse en defaults. No reproducir el gráfico ilustrativo como historia real.
6. Mantener español/inglés, pluralización, decimales y unidades. Probar nombres largos de comidas y traducciones más largas.
7. Usar roles/labels/estados accesibles, navegación VoiceOver/TalkBack, foco y anuncios de cambios pertinentes. Etiquetas de progreso que describan valores, no solo colores.
8. Adoptar objetivos táctiles de proyecto de al menos 48 dp en Android; comprobar equivalencia y experiencia iOS. Como referencia de contraste usar 4,5:1 para texto normal y 3:1 para texto grande; medir cada par real y controles. Esta referencia no certifica cumplimiento integral.
9. Escalar texto sin cortar y respetar reducir movimiento. Las animaciones deben ser cortas, funcionales y opcionales. No radar neón, efectos brillantes o partículas permanentes.
10. Mantener modo Sencillo con el registro principal; Avanzado añade módulos. Permitir ocultar hábitos/rachas y herramientas sensibles.
11. Probar en 320/360/390/430 dp, con aumento de fuente y nombres largos. Probar dispositivo Android modesto e iPhone; el render de navegador no demuestra comportamiento nativo.
12. Entregar capturas de las seis pantallas reales, commit/diff, inventario de componentes, fuentes/imágenes y reporte de pruebas. No declarar mejora comercial comprobada sin datos.

## 6. Qué demuestra el prototipo y qué queda pendiente

El HTML permite navegación entre pantallas, vista Cena/Merienda, búsqueda y categorías Pollo/Mariscos sobre dos ejemplos, modal de porción, botón de agua y decisiones de meta como demostración. No persiste diario, no tiene backend, no valida nutrientes, no implementa filtros de alergias ni registro. El modal del flujo de registro describe el destino en la app. Las metas adaptativas y scores siguen sujetos a la resolución técnica anterior.

El encabezado de maqueta y la marca de datos de ejemplo son ayudas de revisión: no transferir avisos técnicos de prototipo a la UI productiva. Sí mantener en producción las etiquetas de estimación y de imagen ilustrativa que ayuden al usuario a decidir.

El cambio de #4 a hábitos, el ocultamiento de ayuno y la retirada del gráfico por peso son decisiones propuestas de diseño. Conservar las funciones en el registro de alcance y confirmar su diseño final; no borrar datos ni lógica existente para reproducir este boceto.

## 7. Fuentes de accesibilidad

Consultadas el 1 de octubre de 2026. Comprobar la versión instalada antes de elegir APIs.

- React Native: https://reactnative.dev/docs/accessibility - roles, etiquetas, estados y diferencias entre plataformas.
- Android: https://developer.android.com/guide/topics/ui/accessibility/apps - objetivos táctiles y accesibilidad de aplicaciones.
- W3C: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html - ratios de contraste de referencia.

La documentación web consultada no reemplaza pruebas nativas del proyecto. Esta propuesta no altera el catálogo de pago ni resuelve por sí sola los hallazgos técnicos de la auditoría.

## Mensaje de ejecución para Claude

Implementa primero un lote visual pequeño: Hoy Sencillo y ¿Qué como ahora?, con sus componentes compartidos. Usa los archivos para entender jerarquía y flujos; confirma datos y rutas reales. Entrega capturas y diff antes de extender a las otras cuatro. Continúa manteniendo privacidad, compras, historial y coherencia de modos. Las herramientas adaptativas y los cambios nutricionales se verifican mediante la resolución técnica, no mediante esta maqueta. No publiques ni despliegues por esta instrucción.

## 8. Incorporación de la propuesta de Gemini

Se recibió y leyó `gemini-code-1790867779059.html` durante este trabajo. Su archivo se conserva intacto como referencia, no como código recomendado para producción.

| Aporte de Gemini | Resolución | Motivo |
| --- | --- | --- |
| Buscador y categorías del explorador | Incorporado a #3, funcional en los dos ejemplos locales. | Facilita encontrar una idea; estados vacíos visibles. Pollo/Mariscos son categorías del demo, no filtros de alergias. |
| Secciones claras y ritmo de espaciado | Incorporado a los componentes compartidos. | Diferencia resumen, registro y detalle sin recargar. |
| Navegación inferior de contraste fuerte | Mantener contraste y estado activo; conservar etiquetas Hoy/Progreso/Coach/Ajustes. | Una barra oscura es alternativa estética, pero emojis sin etiqueta son ambiguos. El + debe abrir registro, no descubrir recetas. |
| Selector horizontal de días | Propuesta para diario/plan semanal posterior, no implementada como datos falsos. | Útil si se conecta a fecha real; no ampliar el alcance a un planificador nuevo ahora. |
| Rejilla de recetas en dos columnas | Propuesta condicionada a espacio y fuente; lista en móvil como base. | Fotos grandes y títulos legibles. Con fuente grande usar una columna. |
| Verde esmeralda/blanco y gradientes | No adoptar como cambio de identidad. | El brief exige naranja/crema; no se justifica convertir la marca en una app genérica verde. |
| Onboarding, objetivos y perfil nuevos | Fuera de este lote; conservar en referencia. | No son las seis pantallas originales y requieren flujos/datos que no se pidieron implementar. |
| Emojis grandes y ensalada rebotando | Sustituir por iconos coherentes y movimiento opcional. | Variación entre plataformas, distracción y falta de tratamiento de reducir movimiento. |
| Recetas y nombre de usuario inventados | No transferir a la app. | Carlos Gómez, quinoa, salmón y datos nuevos son ejemplos; usar perfil y catálogo reales, sin confundirlos con datos validados. |

Problemas comprobables en el HTML de Gemini: dependencia de CDN Tailwind y Google Fonts, altura fija 844 px, controles de objetivo sin lógica de selección, búsqueda sin lógica, chips sin interacción, botones de navegación sin nombres accesibles descriptivos y sin textos visibles, + dirigido al explorador, gráfica ilustrativa sin ejes y sin descripción accesible, animación bounce sin tratamiento explícito de movimiento reducido. El resumen 68 % coincide aproximadamente con 1.420/2.100, pero el aro dibujado con un borde de otro color no está ligado a ese porcentaje. No diagnosticar un fallo de la app nativa a partir de este HTML.

La integración final conserva la dirección naranja/crema, usa categorías y búsqueda reales de demostración y no adopta funciones o cifras nuevas por copiar una plantilla. El concepto de IA de dos pantallas ilustra la dirección editorial/fotográfica; la versión final incorpora búsqueda/categorías. Claude debe tomar el HTML y esta especificación como referencia de flujo; el concepto de imagen no demuestra una interacción implementada.

## 9. Verificación efectuada y límites de entrega

Se ejecutó la comprobación de sintaxis JavaScript con Node, revisión de referencias locales en siete HTML propios y comprobación de ausencia de dependencias de internet en esos archivos. El HTML original de Gemini se conserva aparte y sí usa servicios externos.

Contrastes calculados desde los valores hex: blanco #FFFFFF sobre naranja #B4431F = 5,58:1; secundario #63685E sobre crema #FAF6EF = 5,31:1; texto #272B25 sobre crema = 13,37:1. Se aplicó la fórmula de luminancia relativa sRGB y (L mayor + 0,05)/(L menor + 0,05). Son comprobaciones de esos pares, no una auditoría integral de accesibilidad.

No se ejecutó render ni interacción de HTML en Chromium: el navegador no estaba instalado y su descarga falló. No hay capturas de navegador de las seis pantallas ni prueba nativa. Se inspeccionó visualmente el concepto de IA; los HTML requieren revisión en navegador y posteriormente en React Native. No presentar el script de prueba no ejecutado como resultado aprobado. El detalle está en verificacion-prototipo.json.
