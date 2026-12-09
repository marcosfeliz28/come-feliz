# 100 puntos para que Dot (ChatGPT) analice (9 de diciembre de 2026)

Reglas: solo leer y analizar. Sin créditos, sin cambios en la app ni en consolas. Para cada punto responde: **OK / PROBLEMA / NO VERIFICABLE**, con evidencia (archivo, línea o captura) y un arreglo concreto si hay problema. Entrega en `docs/entregas-dot/ANALISIS-100-PUNTOS.md`, con los problemas primero, ordenados por gravedad. Código: bundle candidata-22 (`assets/ui/qa/candidata-22/`, rama `wt/cand22`) y `docs/paquete-codigo/`.

## A. Legal, privacidad y tiendas (1–14)
1. Política de privacidad (`server/src/pages/legal.ts`) contra lo que el código realmente recoge y envía. Tabla dato → dónde sale → declarado sí/no.
2. Términos: ¿alguna frase que suene a promesa de resultados, garantía o consejo médico?
3. Las etiquetas «Seguridad de los datos» (Google) y «Privacidad de la app» (Apple) del paquete de tienda contra el código.
4. Clasificación por edades: respuestas del cuestionario contra el contenido real (anuncios, fotos, chat).
5. Anuncios: ATT, UMP/consentimiento, rating G y bloqueo de categorías sensibles; ¿falta algo para pasar la revisión de Apple 2.5.18?
6. Textos de la ficha de la tienda (ES/EN) en `docs/PAQUETE_TIENDA_1.0.md`: ¿algún claim no permitido?
7. Borrado de cuenta y de datos: ¿lo que dice la política coincide con lo que hace el botón y el servidor?
8. Copias de seguridad de Android y iCloud: ¿lo declarado es cierto?
9. Los dos correos que envía el usuario («Enviar reporte», «Reportar este anuncio»): ¿se declaran bien?
10. Resumen por WhatsApp: ¿qué datos viajan y quién los recibe? ¿La política lo dice?
11. Asistente de la Central (IA): ¿qué sale hacia Anthropic y se declara?
12. Códigos de barras y supermercado (Open Food Facts): ¿qué dato sale y se declara?
13. «Coach de fitness y de transformación»: ¿aparece siempre así y nunca como médico o nutricionista, en app, tienda y legales?
14. Permisos de Android y iOS declarados contra los que de verdad usa cada función.

## B. Nutrición y cálculos (15–28)
15. Fórmula de calorías (Mifflin-St Jeor × actividad): revisar contra la fuente y los redondeos.
16. «Alta en proteína» al 40 % (40/25/35) y sus topes: ¿coherente y sin lenguaje de promesa?
17. «Equilibrado» (1,6 g/kg y 35 %): ¿coincide con las guías citadas?
18. Reparto por comida de la proteína: ¿suma bien y respeta los topes?
19. Meta mínima (1200 mujeres, 1500 hombres, 1200 sin sexo): ¿se aplica en todos los caminos (Macros, Perfil, Recalcular, reto)?
20. % de grasa opcional y masa magra: ¿se usa igual en todas las pantallas?
21. Ritmo de pérdida/aumento y su tope: ¿los avisos son claros y no médicos?
22. Unidades kg/lb y cm/ft-in: ¿conversiones y redondeos consistentes?
23. Semáforo de macros: ¿umbrales razonables y textos sin juicio?
24. Metas con fecha (historial de metas): ¿qué día usa cada pantalla?
25. Porción del reto según la meta (×0,80–1,30, múltiplos de 5 g): ¿casos raros?
26. Palabras dominicanas de la voz («un chin» 5 g, «un puñito» 30 g, «un pote»): ¿valores razonables?
27. Medidas raras de USDA quitadas: ¿alguna que debió quedarse?
28. Etiquetas Crudo/Cocido: ¿algún alimento mal clasificado?

## C. Retos, planes y precios (29–42)
29. Los 28 días del reto Secado: coherencia de kcal, macros y compras.
30. Los 28 días del reto Aumento: lo mismo.
31. Alternativas dominicanas (lechosa, pollo a la plancha, maní sin sal, tilapia con aguacate): valores nutricionales y avisos de alergia.
32. Los 56 consejos diarios (notificaciones de las 8:00): tono, claims y repeticiones.
33. Días 22–28 de los retos: contenido y orden.
34. Estructura de precios aprobada (10 SKUs): ¿coherente entre código, tienda y textos?
35. Reglas de planes: corte 18:00, feriados cuentan, cupo semanal de 10, 7 días de chat, formulario cada 6 meses.
36. Formulario de elegibilidad del plan: ¿preguntas de salud necesarias, innecesarias o riesgosas?
37. Mensaje de rechazo o derivación a un médico: ¿tono correcto y sin diagnóstico?
38. Plan de Glúteos (precios con 15 % menos): ¿coherente en todas partes?
39. Reembolsos y «Restaurar compras»: ¿textos correctos por tienda?
40. «¿No tienes tarjeta de crédito?»: ¿cada tienda nombra solo su método?
41. Planes vencidos, renovación y aviso a los 5 días: ¿casos extremos?
42. Chat con el coach: horarios, fuera de horario y 7 días posteriores: ¿textos claros?

## D. Suplementos y ejercicios (43–58)
43. 512 fichas de suplementos: muestra de 40 al azar, nivel de evidencia por uso y fuentes.
44. Sustancias riesgosas: ¿alguna que se pueda marcar «Lo tomo» y no debería?
45. Frases de «no hay evidencia» o negativas: ¿queda alguna?
46. Las 6 fichas «en revisión» (whey y otras): borrador completo ES/EN.
47. Dosis y precauciones: ¿alguna dosis sin fuente?
48. Enlaces de fuentes: ¿rotos o de baja calidad?
49. Las 4 fichas destacadas: ¿mantienen el nivel de evidencia aprobado?
50. 92 ejercicios: técnica descrita contra el video o la foto (por ID).
51. Videos aceptados contra los retenidos: lista final y motivos.
52. Estilo de fotos: ¿cuáles rompen la regla de fondo claro, ropa verde y sin texto?
53. Miniaturas oscuras (SW15): ¿alguna ilegible a 52 y 64 px?
54. Ejercicios sin variante para casa o sin equipo: ¿huecos?
55. Mapa corporal: ¿cada zona tiene ejercicios y nombres correctos en ES/EN?
56. Cardio, estiramiento y pliometría: ¿qué faltaría para tener contenido real?
57. Nombres de ejercicios en español dominicano contra estándar: ¿confusiones?
58. Advertencias de seguridad en ejercicios (rodillas, espalda): ¿bien redactadas y no médicas?

## E. Textos y traducciones (59–70)
59. Paridad ES/EN: claves, plurales y marcadores `{{x}}`.
60. Tono: ¿consistente con «Coach de fitness y de transformación»?
61. Palabras que se parten con letra Muy grande: lista de las más largas por idioma.
62. Faltas de ortografía o de acentos en `es.ts`.
63. Inglés con español mezclado (y al revés) en datos de alimentos, ejercicios y suplementos.
64. Mensajes de error: ¿claros, sin culpar al usuario ni a su internet cuando no es?
65. Notificaciones locales: textos y horas.
66. Textos de pantallas vacías y de «No disponible».
67. Textos de permisos (cámara, notificaciones, fotos).
68. Texto «Obtén calorías y macros estimados» (la foto con IA): aclarar que es una estimación.
69. Nombres de alimentos regionales (RD, México, Caribe): ¿faltan los más comunes?
70. Glosario: ¿términos técnicos sin explicar?

## F. Diseño, accesibilidad y UX (71–84)
71. Títulos en negrita y verde distintos de las opciones, en las 53 pantallas rediseñadas.
72. Claro y oscuro con la misma estructura, pantalla por pantalla.
73. Contraste: ¿pares de color bajo 4,5:1?
74. TalkBack/VoiceOver: etiquetas, estados (seleccionado, activado) y orden de lectura.
75. Objetivos táctiles de 48 dp.
76. Letra Muy grande: ¿pantallas que no caben o se cortan?
77. Pantallas de 320 y 360 dp.
78. Tableta: columna de 750 dp.
79. Barra inferior «5 + Más»: ¿cabe y se entiende?
80. Flujos de bienvenida y primer uso: ¿dónde se perdería una persona nueva?
81. Callejones sin salida o botones que no hacen lo que dicen (tabla del 642 botones).
82. «Atrás» con datos sin guardar: ¿todas las pantallas con texto libre lo protegen?
83. Estados de carga, error y vacío: ¿consistentes?
84. Animaciones y movimiento reducido.

## G. Seguridad y servidor (85–94)
85. Superficie de ataque del Worker: tabla ruta → auth → límite de peticiones.
86. Secretos: ¿alguno en código, APK o repo? Revisar el historial de git.
87. Cifrado extremo a extremo de chat y planes: ¿puede el servidor leer algo?
88. Cambio de llave del cliente: ¿ataques de suplantación posibles?
89. Panel de admin: bloqueo global tras 100 intentos; opciones (Cloudflare Access, lista de IP).
90. Webhook de RevenueCat y firmas: ¿validación completa?
91. Migraciones 0019–0024 y copias de seguridad: ¿riesgo de pérdida?
92. Límites de tamaño de cuerpos y fotos: ¿alguna ruta sin límite?
93. Dependencias con avisos de seguridad (24 en la app): ¿cuáles llegan al APK?
94. App en el teléfono: datos locales, capturas bloqueadas (FLAG_SECURE), enlaces profundos sin autorización.

## H. Lanzamiento y negocio (95–100)
95. Lista de pasos de `docs/PAQUETE_TIENDA_1.0.md`: ¿falta algo para Google Play y App Store?
96. Prueba cerrada de Google (12 personas × 14 días): plan para conseguirlas y mensajes para invitarlas.
97. Imágenes de tienda con el logo nuevo (ícono 512 y portada 1024×500): propuesta, sin generar.
98. Cuatro frases de venta para la ficha de la tienda, sin promesas de resultados.
99. Riesgos de reseñas negativas o reportes: textos de soporte y respuestas tipo.
100. Lista ordenada de lo que haría falta para publicar la versión 1.0, con quién hace cada cosa (Marcos, Claude, Claude PC, Dot).
