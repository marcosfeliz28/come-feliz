# 100 análisis distintos que Dot (ChatGPT) debe hacer a Come Feliz (9 de diciembre de 2026)

**Reemplaza** a `PEDIDO-100-PUNTOS-DOT-2026-12-09.md`: Marcos pidió 100 **tipos de análisis**, no 100 puntos. Cada análisis es una técnica distinta aplicada a toda la app (código: bundle candidata-22 y `docs/paquete-codigo/`; capturas de la PC en `claude/pc-android-qa-20`).

Reglas: solo leer y analizar. Sin créditos, sin cambios en la app ni en consolas, sin atacar producción. Por cada análisis entrega: **método usado → hallazgos (OK / PROBLEMA / NO VERIFICABLE) → evidencia (archivo, línea o captura) → arreglo propuesto**. Entrega en `docs/entregas-dot/ANALISIS-100-TIPOS.md`, por bloques (A–L), con los problemas graves primero. Si un análisis necesita ejecutar algo en un teléfono, pide a Claude PC en la sala el encargo exacto.

## A. Código y arquitectura (1–12)
1. Revisión de tipos TypeScript: usos de `any`, `as` forzados y `@ts-ignore`.
2. Código muerto: funciones, archivos y claves de traducción sin uso.
3. Dependencias circulares entre módulos.
4. Complejidad ciclomática: las 20 funciones más difíciles de mantener.
5. Duplicación de código entre pantallas.
6. Mapa de cobertura de pruebas por módulo: qué lógica crítica no tiene prueba.
7. Calidad de las pruebas: ¿verifican comportamiento o solo que «no falle»? Propuesta de pruebas de mutación.
8. Manejo de errores: `catch` vacíos, errores tragados, mensajes genéricos.
9. Condiciones de carrera y trabajo asíncrono (guardados simultáneos, doble toque).
10. Manejo de nulos y valores no definidos en datos externos.
11. Estado global (stores) frente a estado local: fugas y duplicación.
12. Consistencia de nombres, estructura de carpetas y convenciones.

## B. Datos y almacenamiento local (13–20)
13. Esquema SQLite local y sus migraciones: ¿se puede perder algo al actualizar?
14. Integridad referencial y datos huérfanos.
15. Índices y consultas lentas con 2 años de diario.
16. Ida y vuelta de respaldo y restauración: ¿vuelve todo igual?
17. Respaldos de versiones viejas: ¿restauran sin cambiar las metas?
18. Recuperación ante corrupción o un guardado interrumpido.
19. Límites de tamaño: fotos, notas, listas largas, texto enorme.
20. Zonas horarias, cambio de hora y medianoche en las fechas guardadas.

## C. Rendimiento (21–30)
21. Tiempo de arranque en frío y en caliente.
22. Uso de memoria en sesiones largas.
23. Tamaño del APK y del AAB: qué pesa más y qué se puede quitar.
24. Peso de imágenes y videos incluidos: ¿alguno fuera de presupuesto?
25. Renders innecesarios y listas largas (búsqueda de alimentos).
26. Fluidez al desplazarse en un teléfono de gama baja.
27. Consumo de batería: tareas en segundo plano y notificaciones.
28. Consumo de datos y peticiones de red por sesión.
29. Estrategia de caché y comportamiento sin conexión.
30. Costo de las dependencias: ¿cuáles se pueden eliminar?

## D. Seguridad de la app en el teléfono (31–40)
31. Secretos y claves dentro del APK o del repositorio, incluido el historial de git.
32. Enlaces profundos y actividades exportadas: ¿abren pantallas privadas sin pasar por la app?
33. Datos guardados sin cifrar en el teléfono.
34. Información personal en logs y en reportes de errores.
35. Protección contra capturas de pantalla y la vista de apps recientes.
36. Qué sale en los respaldos del sistema (Android y iCloud).
37. Permisos pedidos frente a permisos necesarios.
38. Entradas hostiles: texto enorme, símbolos, código y archivos raros en cada campo.
39. Seguridad de enlaces externos y del navegador integrado.
40. Dependencias con vulnerabilidades conocidas: ¿cuáles llegan al APK?

## E. Seguridad del servidor (41–52)
41. Tabla de rutas: quién puede llamar a cada una.
42. Acceso a datos de otro usuario (IDOR) en cada ruta.
43. Límites de peticiones y abuso de costos.
44. Inyección SQL y validación de entrada en cada campo.
45. Tamaños máximos de cuerpos y de archivos.
46. Firmas, repetición de peticiones y vencimiento de la hora.
47. CORS, cabeceras de seguridad y mensajes de error que revelan de más.
48. Panel de administración: bloqueo global tras 100 intentos y alternativas.
49. Webhook de RevenueCat: validación de la firma y de eventos duplicados.
50. Tareas programadas (cron): ¿pueden borrar o duplicar algo?
51. Migraciones 0019–0024: riesgo de pérdida y plan de vuelta atrás.
52. Costos de Cloudflare y de Anthropic: escenarios de abuso o picos.

## F. Criptografía y privacidad técnica (53–58)
53. Cifrado extremo a extremo del chat: qué puede leer el servidor.
54. Cambio de llave del cliente: riesgos de suplantación.
55. Generación de claves y aleatoriedad.
56. Cifrado de PDF, planes y fotos del chequeo.
57. Eliminación real de datos: ¿borra de verdad en el servidor y en los respaldos?
58. Identificadores del dispositivo y del usuario: qué se puede cruzar.

## G. Legal y cumplimiento (59–70)
59. Mapa de flujo de datos: cada dato, a dónde va, quién lo recibe, base legal.
60. Política de privacidad contra lo que el código hace, línea por línea.
61. Términos de uso: cláusulas peligrosas o ausentes.
62. Lenguaje médico: frases que parezcan diagnóstico, tratamiento o promesa en toda la app.
63. Lenguaje de publicidad: «garantizado», «resultados», testimonios.
64. Cumplimiento RGPD y derechos del usuario (acceso, borrado, portabilidad).
65. Datos de menores y la edad mínima de 18 años.
66. Licencias de librerías y atribución de fuentes de datos (USDA, Open Food Facts, fuentes de suplementos).
67. Derechos de las fotos y los videos (propios, generados con IA, de terceros).
68. Reglas de reembolso por tienda y su coherencia con la app.
69. Obligaciones fiscales y de contrato con los coaches (señalar, no asesorar).
70. Cumplimiento de la ley dominicana de protección de datos (señalar riesgos).

## H. Contenido de nutrición (71–78)
71. Consistencia de macros: ¿kcal ≈ 4P + 4C + 9G en todo el catálogo?
72. Valores atípicos en la base de alimentos.
73. Duplicados y nombres confusos de alimentos.
74. Unidades y porciones: ¿suenan reales para cada alimento?
75. Alérgenos y avisos (maní, mariscos, gluten, lácteos).
76. Plausibilidad de los 28 días de Secado y de Aumento.
77. Alimentos dominicanos y regionales que faltan.
78. Fuentes de los datos y su fecha de revisión.

## I. Contenido de ejercicio y suplementos (79–84)
79. Coherencia entre cada ficha de ejercicio y su foto o video.
80. Seguridad de los ejercicios y de los avisos.
81. Nivel de evidencia por uso en 512 suplementos (muestra amplia).
82. Dosis y precauciones sin fuente.
83. Enlaces de fuentes: rotos, redirigidos o de baja calidad.
84. Lenguaje de promesa o de negación de evidencia en suplementos.

## J. Textos y traducciones (85–89)
85. Paridad ES y EN: claves, plurales y marcadores.
86. Expansión del texto: las traducciones que no caben con letra grande.
87. Ortografía, acentos y puntuación.
88. Tono y voz de la marca en cada tipo de mensaje.
89. Español dominicano contra español neutro: dónde conviene cada uno.

## K. Diseño, accesibilidad y experiencia (90–97)
90. Contraste de color de cada par texto y fondo, en claro y oscuro.
91. Tamaño de los objetivos táctiles.
92. Lector de pantalla: etiquetas, estados y orden de lectura.
93. Letra Muy grande y pantallas de 320 dp.
94. Consistencia de componentes y de títulos en las 53 pantallas rediseñadas.
95. Heurísticas de usabilidad (Nielsen) en los 5 flujos principales.
96. Primer uso: dónde se perdería una persona nueva.
97. Callejones sin salida y botones que no hacen lo que dicen.

## L. Tiendas y negocio (98–100)
98. Cumplimiento de las guías de revisión de Apple y de las políticas de Google Play: riesgos de rechazo.
99. Precios frente a la competencia y estructura de planes.
100. Plan de lanzamiento de la 1.0: pasos, responsables (Marcos, Claude, Claude PC, Dot), riesgos y orden.
