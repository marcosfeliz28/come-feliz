# Los 30 puntos del registro · resultados de la noche del 16 al 17 de diciembre

**PASA** se limita al objeto indicado. **PARCIAL** significa que hay pruebas favorables de una parte y falta el recorrido completo. **NO PROBADO** indica ausencia de prueba específica esta noche. **FALLA** identifica un defecto reproducido incluso si quedan otras vistas por revisar. Un mismo ensayo puede respaldar varias filas. Las cifras de suites compartidas no se suman.

- [Cliente y herramientas](local.md) · [casos](local/casos.tsv). C55 c59b17eb, 414/414 aserciones principales correctas y 46/46 complementarias. **FALLA el cierre de Jest** en la selección principal, salida 1. [Diagnóstico](diagnostico.md) de PlanRunCard, 8/8 en ambas variantes, salida 0 solo en la copia corregida. No se aplicó el cambio.
- [Servidor](servidor.md). Lecturas públicas y pruebas aisladas sobre la base C51 del despliegue informado. 321/322 inicialmente. El archivo plans pasó 26/26 al extender el tiempo. La prueba de límite por hora superó los 5 segundos originales.
- [Inspección en tema claro](revision-claro.md) · [Medios](webmedia.md). Chat y compras permanecieron apagados. Las pruebas simuladas no acreditan cuentas, cobros ni entrega en producción.

| Punto | Dictamen | Qué se comprobó y qué falta |
|---|---|---|
| 17 Recordatorios | PARCIAL | 68 casos de preferencias, horarios y controles. Falta observar llegada y cancelación en el teléfono. |
| 21 Maestro | PARCIAL | Nueve archivos válidos para QA con pasos. Falta ejecutar los recorridos en Android. |
| 42 Navegación | PARCIAL | Se probaron navegación y retornos con dobles. [Pila conservada desde C53](continuidad.md). Falta repetir las tres rutas de Suplementos en C55. |
| 53 PDF del plan | PARCIAL | Se imprimieron dos planes ficticios y se comprobó su contenido. Falta entrega de Central y apertura en teléfono. |
| 92 TalkBack | NO PROBADO | Sin recorrido hablado por comida, ejercicio y suplemento. La comprobación del visor es independiente. |
| 106 Demo del revisor | PARCIAL | Cliente simulado y review-demo 8/8 en servidor local. Falta cuenta revisora y recorrido de tienda. |
| 107 Reenvío | PARCIAL | Solicitud simulada y plan-resend 4/4. Falta recepción del plan en otro teléfono. |
| 117 Fuera de horario | PARCIAL | chatOffHours cubre el texto. Bloqueado el chat real. |
| 126 Tres flujos nuevos | PARCIAL | La suite maestroFlows comprobó selectores y respaldo sintético. Falta ejecución en Android de los flujos 7–9. |
| 131 Renovación | PARCIAL | 18 casos de reglas y selección de un mes. Compra de prueba bloqueada. |
| 136 Meta vigente | PARCIAL | 20 casos de fechas y recálculo. Falta comparar historial visible en Hoy y Progreso. |
| 139 Ajuste | PARCIAL | Cuatro casos de ciclos de 28 días y exclusión del día final. Falta fecha visible del plan. |
| 149 Chat vacío | PARCIAL | Se validaron ejemplos locales. Conversación real bloqueada. |
| 155 Aviso a cinco días | PARCIAL | Lógica de fecha, destino y duplicados. Falta entrega en teléfono con plan activo. |
| 156 Avísame el lunes | PARCIAL | Se simuló el aviso al reabrir cupos. Falta comprobar el alta y la entrega del lunes con servidor. |
| 157 Resumen del reto | PARCIAL | 28 casos con rachas, progreso y datos locales. Falta final real del reto en el dispositivo. |
| 158 Ayuda sin tarjeta | PARCIAL | [4/4 locales](ampliacion.md) de ayuda por idioma y plataforma. Tienda apagada y opciones regionales sin cuenta NO PROBADAS. |
| 166 Cambio de llave | PARCIAL | Detección y avisos en cliente, coach-keys 8/8. Falta cambiar una llave durante un envío en Central y verificar destinatarios. |
| 174 PDF accesible | PARCIAL | PDF de prueba con idioma y estructura etiquetada. Falta comprobar el orden de lectura hablado y la salida de Central. |
| 177 Aviso de respaldo | PARCIAL | backupReminder 4/4 en el cliente. Falta verlo en Ajustes con historial suficiente. El respaldo R2 es otro punto. |
| 179 Títulos | PARCIAL | Búsqueda en ambos Android. «Comida típica y básicos» y «Arroz blanco hervido» en español. No se examinaron todos los grupos, créditos por fila ni el inglés. |
| 181 PDF Carta | PARCIAL | [Carta](local/letter.pdf) 612 × 792 y [A4](local/a4.pdf) 595 × 842 puntos en las dos páginas. Falta operar el selector de Central y comprobar el pie final. |
| 198 Clics | PARCIAL | Casos locales de destinos de metas y navegación. Falta recorrer el inventario de controles en Android. |
| 203 Galería | FALLA | Android 2,0 corta el buscador en 10/12 combinaciones y divide una palabra en ZTE Muy grande en los dos temas. Las tres rutas sensibles mantienen la protección. |
| 210 Fotos y piloto | NO PROBADO | No quedó identificada la terna con el piloto como lote para evaluación visual. [128/129 indirectas](ampliacion.md), una discrepancia CRLF en el checkout. |
| 212 Entrega por Central | PARCIAL | Hay pruebas locales de reenvío. Falta validar la selección de destinatario y recepción en el dispositivo nuevo. |
| 246 Perfil de compras | PARCIAL | Cobertura indirecta de ajuste, avisos, reenvío y resumen. No se cerraron las siete filas del perfil. Tienda apagada. |
| 247 Herramientas Nemotron | PASA local | 16/16, ocho por herramienta, en la revisión b2bb3590 con repositorios y CSV ficticios. No se empaquetó una versión de producción. |
| 255 Videos | PARCIAL | Se decodificaron los medios del catálogo. Falta verificar los ocho en la rutina, con pausa y reanudación según corresponda. |
| 315 Visor | PARCIAL | ZTE con posición en ambos sentidos y fecha detectadas en el audio digital. OUKITEL confirmó posiciones y fechas distintas en ambos sentidos por reconocimiento automático. NO PROBADO el recorrido manual con gestos y retorno del foco de accesibilidad. [Traza](traza.jsonl). |

[Pruebas complementarias](ampliacion.md) · [Comparación C53 y C55](continuidad.md) · [Resultados en Android](traza.jsonl)
