# Come Feliz · 30 puntos marcados «Hecho» · Antecedentes de prueba

Corte del registro vivo comprobado por coordinación, actualización 17-dic, 279 entradas, filtro «Hecho, falta probar en el ZTE». La copia [puntos.json](https://github.com/marcosfeliz28/come-feliz/blob/4327f165/docs/registro/puntos.json) solo contiene 193 entradas y 22 «hecho». Para seleccionar los 30 prevalece el [registro vivo](https://claude.ai/artifact/NKjMnWZEvpNL51rDR7u1cW). Esta tabla documenta evidencia anterior a la sesión nocturna. No transfiere aprobaciones entre candidatas ni presume cuentas habilitadas por el despliegue.

## Fuentes y lectura

- PC en [a9a7b888](https://github.com/marcosfeliz28/come-feliz/tree/a9a7b888/docs), Qn significa QA_ENCARGO_n.md. [B56](https://github.com/marcosfeliz28/come-feliz/blob/a9a7b888/assets/ui/qa/encargo-56/QA_56_B.md) detalla OUKITEL C22.
- Dot en [a2aa0224](https://github.com/marcosfeliz28/come-feliz/tree/a2aa0224/docs/revisiones-dot), COT es 2026-12-15-COTEJO-Y-RESUELTO.md. Los identificadores de informe R53, R54 y R56 se refieren a los archivos PRUEBAS-C53, PRUEBAS-C54 y PRUEBAS-C56. Los números después de L indican líneas.
- [Guion PC](https://github.com/marcosfeliz28/come-feliz/blob/4327f165/docs/ENCARGO_PC.md) especifica casos, sin demostrar ejecución. Los resultados automáticos C51 de COT L646–648 incluyen pruebas con dobles. El chat y las compras siguen apagados. No activar esas funciones ni generar compras o comunicaciones para completar la tabla.

| Punto | Evidencia anterior y alcance | Falta para cerrar |
|---|---|---|
| 17 Recordatorios | Q56 L26, ZTE C22, una alarma hacia 07:55 y aviso de descanso en segundo plano. No se vio llegar el consejo de ese día. | Confirmar entrega única del consejo y cancelación en C55. |
| 21 Maestro | Q56 L19, ZTE C22, PASA 9/9. | Evidencia C55 por flujo y de integración continua. No disparar CI. |
| 42 Navegación | Q81 L13 duplicaba la lista. R53 L103–105 PASA A 6/6, A2 6/6, B en frío 6/6 y sobre Inicio 6/6. | Confirmar que el código de retorno se conserva en C55. No extrapolar al resto de Q79 L12. |
| 53 PDF del plan | Q55 L105 prueba PDF de biblioteca, distinto del plan. | Abrir y cotejar un PDF de plan ficticio contra su origen. |
| 92 TalkBack | Q56 L28 pendiente. R56 y anexo prueban teclado y activación del servicio. | Deslizamiento y doble toque reales en comida, serie y suplemento, roles y estados. Guion PC L962–967. |
| 106 Demo de revisor | COT L169–178 y L647–648, automatización C51 con revisor simulado. | Bloqueado el recorrido con revisor y tienda de prueba. |
| 107 Reenvío | COT L239–248 y L647–648, pruebas simuladas de solicitud. | Probar con dos instalaciones ficticias y un plan. Verificar recepción solo en el dispositivo nuevo. |
| 117 Fuera de horario | COT L179–188 y L647, cobertura simulada. | Chat apagado. Validar los dos lados del límite horario de RD. |
| 126 Tres flujos Maestro | Q56 L19 incluye 7 letra muy grande, 8 restauración y 9 Lo comí. | Subconjunto de 21. Usar respaldo sintético y perfil aislado para restauración. |
| 131 Renovar un mes | COT L189–198 y L647, cobertura local. | Compras apagadas. Verificar una sola prórroga al renovar en sandbox. |
| 136 Meta vigente | Q55 L29–33 y 81 discrepancia Hoy y Progreso. COT L38–43 y L646, pruebas locales. | Dos metas en fechas distintas, comparar ambos días en Hoy y Progreso tras reiniciar. |
| 139 Próximo ajuste | COT L269–278 fija 28 días. | Comparar fecha inicial +28 con Central y plan en teléfono. |
| 149 Chat vacío | COT L199–208 y L647, ejemplos cubiertos con dobles. | Chat apagado. Validar ejemplos sin conversación y desaparición tras primer mensaje de prueba. |
| 155 Aviso a cinco días | COT L209–218 y L647, cálculo de avisos. | Plan activo ficticio, permiso y reloj controlado. Confirmar un aviso en F−5 y destino correcto. |
| 156 Avísame el lunes | COT L219–228, capacidad y alta. | Simular cupo lleno, alta única y aviso al reabrir el lunes en entorno aislado. |
| 157 Resumen | B56 L18 PASA en OUKITEL C22 con reloj adelantado, repetición volvió a día 1 pero dejó inicio futuro. | Validar resumen y repetición en ZTE con datos de reto vencido sin alterar reloj real. |
| 158 Ayuda sin tarjeta | COT L229–238, cobertura local L647. | Compras apagadas. Comprobar texto regional en las tiendas de prueba. |
| 166 Cambio de llave | R53 L34–42 PASA en Central y D1 local limpia. A excluido y B descifró uno, 42 respuestas 200. El contador final excluye la revisión previa. | No acredita reenvío del plan ni recepción en teléfono nuevo. |
| 174 PDF accesible | Guion PC L1085 pedía PDF etiquetado. | Comprobar estructura, idioma, orden y lectura del PDF generado de plan. |
| 177 Respaldo | B56 L16 PASA a 35 días en OUKITEL C22 y descarte persistente. Mide días transcurridos. | ZTE, umbral 29/30 y reinicio tras respaldo. |
| 179 Títulos | B56 L8 títulos correctos en C22, USDA seguía en filas. COT L56–61. | Buscar arroz en ZTE y distinguir encabezados de atribución por fila. |
| 181 PDF Carta | Guion PC L1086 pedía selector Carta/A4. | Exportar ambos, verificar 612×792 y aproximadamente 595×842 puntos sin recortes. |
| 198 Clics | COT L705–711 y 775–781 prueban parte de metas, peso, entrada manual de escáner y Anterior desactivado en C51. | Contrastar con el inventario completo de COT L62–79. |
| 203 Galería | COT L759–774 corrige inventario histórico. TODO del 16 L255 documenta 60/72 vistas útiles en el subconjunto de 18 rutas. | Completar huecos de p314 y separar ese subconjunto del inventario total. |
| 210 Tres fotos y piloto de tríceps | Guion PC L1358 registra piloto de 5 créditos cerrado. No demuestra las tres fotos. | Vincular originales, IDs y revisión visual de las tres fotos y del piloto sin generar de nuevo. |
| 212 Central | COT L259–268. R53 L34–42 valida rotación, no entrega de PDF. | Compartir escenario con 107 y registrar aceptación y entrega del plan en Central. |
| 246 Compras QA | COT L132–145 documenta siete filas. | 9/45 reenvío, 13 renovación bloqueada, 17 ajuste, 27 aviso, 28 cupo, 29 reto vencido. Probar solo las rutas habilitadas. |
| 247 Herramientas Nemotron | ASIGNACION-Y-SEGUIMIENTO-2026-12-14.md L18–19 en 4327f165 cita scripts/nemotron-verificar.mjs. | Evidencia conjunta no encontrada. Verificador con informe válido e inválido y armador sobre copia aislada, sin ejecutar publicación. |
| 255 Videos | COT L789–794 PASA en ZTE C51 los cuatro dudosos incluida Plancha. R54 C53 prueba otros tres clips y dos pares estáticos. | Conservar reservas y verificar correspondencia de los ocho IDs con la candidata. |
| 315 Visor | R56 C55 PASA seis pasos de teclado en ambos teléfonos. Anexo C56-TALKBACK, cambio de índice con ADB y ajustes restaurados. | Voz, gestos y foco accesible NO PROBADO. Oír número y fecha en ambos sentidos y confirmar retorno mediante doble toque. |
