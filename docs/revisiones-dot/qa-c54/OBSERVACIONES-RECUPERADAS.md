# QA C54 · observaciones recuperadas y límites

Fecha: 16-dic-2026. Código de app observado: `0008ee89ca0ae952dabafb8a7dd50378a455bbdb` (candidata 52). Paquete: `com.marcosfeliz.comefeliz.qa`.

## Dispositivos

- OUKITEL C57 S, Android 14, serie terminada en `40568`.
- ZTE Z2473, Android 15, serie terminada en `3563`.

No se incluyen direcciones personales, conversaciones, avatares, recibos, credenciales ni claves. Las capturas de borradores de correo y WhatsApp se excluyeron deliberadamente por minimización de datos. La estación Android se desconectó antes de transferir los PNG/XML nuevos; por ello este archivo conserva resultados observados, no sustituye la evidencia binaria perdida.

## Web publicada

| Caso | OUKITEL | ZTE | Nota |
|---|---|---|---|
| comefeliz.app / www.comefeliz.app | PASA | PASA | Portada cargó en ambos dominios. |
| ES y /en | PASA | PASA | /en mostró contenido en inglés. |
| /privacy /support /terms /delete-account | PASA | PASA | Redirigieron a api.comefeliz.app y cargaron. |
| correo | PASA | PASA | Borrador a soporte abierto; no enviado. |
| WhatsApp | PASA | FALLA | OUKITEL abrió borrador sin enviar; ZTE quedó en wa.me sin manejador útil. |
| 3D por toque | PASA | PASA | La vista 360° pasó a estado «Pausar». |
| 3D por foco de teclado | NO PROBADO | NO PROBADO | Tabulador enfocó WebView, no se acreditó el control concreto. |

## App

- Progreso: 20 aperturas en frío (10 por teléfono); 20/20 sin «Algo salió mal». No hubo excepción que guardar.
- Suplementos, pausa de 950 ms tras desplazar: 3/3 por teléfono; 6/6 abrió una ficha. En OUKITEL la fila abierta fue Vitamina D y en ZTE Creatina.
- TalkBack por ADB: árbol estático inspeccionado en Mapa, visor/fotos y Suplementos. Etiquetas y orden visible fueron coherentes; `enabled_accessibility_services=null` y `accessibility_enabled=0` en ambos. Voz, gestos y retorno real de foco: NO PROBADO.
- Galería: las 18 rutas faltantes habían sido abiertas en la evidencia física de C51/C52 ya registrada; la matriz nueva claro/oscuro × dos teléfonos no quedó transferida. Resultado de esta vuelta: NO PROBADO.
- Letra cruzada: se capturaron 72 combinaciones (3 escalas Android × 3 tamaños app × 2 temas × 4 pantallas) en el ZTE; la inspección final y los binarios no quedaron transferidos. Resultado: NO PROBADO, sin afirmar ausencia de cortes.
- Mapa: se recorrieron 21 zonas. Conteos observados: abdomen 4; abductores 5; aductores 0; antebrazo 4; bíceps 5; cuádriceps 5; cuello 0; deltoide frontal 2; deltoide lateral 5; deltoide posterior 4; dorsal 4; glúteos 5; isquiotibiales 5; lumbar 0; oblicuos 4; pantorrillas 6; pectoral 5; sóleo 4; tibial 0; trapecio 2; tríceps 5. Las cuatro zonas con cero mostraron estado orientativo, no fallo.
- Overlay: `docs/medios/humanoide-21-zonas/overlay-espalda.jpg` no existe en el árbol de `ba3c695f` ni en la cabeza Claude leída. Comparación abductores muslo/cadera: NO PROBADO.

## Estado final de los teléfonos

La restauración de escala/tamaño interno no pudo confirmarse después de la desconexión de la estación. Antes de reutilizarlos para QA, comprobar escala Android 1,0, texto app Normal y tema esperado.
