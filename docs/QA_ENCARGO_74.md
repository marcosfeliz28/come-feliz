# QA encargo 74 — candidata 35 (a1fa5766) en ZTE y OUKITEL
APK qa-c35.apk (SHA-256 0cb63384…), paquete com.marcosfeliz.comefeliz.qa. Bundle verificado: SHA-256 d67ca966…, árbol f98e238f. Detalle en `docs/QA_ENCARGO_74.csv`; evidencia en `assets/ui/qa/qa-encargo-74/{zte,oukitel}/`.

| Punto | Resultado |
|---|---|
| 1 P-014 TalkBack (Recordatorios y Guía) | PASA por árbol de accesibilidad (volcado `--compressed`: 0 Switch sin nombre). Falta confirmar con TalkBack real: no se pueden mandar gestos ni oír voz por adb. |
| 2 L1-15 Suplementos | Spinner «Abriendo Suplementos…» al instante: PASA (4/4). Segundo toque ya no abre «Información general»: PASA. **Tiempo de apertura en frío: FALLA, ~9,5–10,6 s (antes ~12 s).** Solo se midió en frío. |
| 3 Palabras partidas | «Marcos» en Coach: PASA en ambos. «Diferencia»: PASA en ZTE; NO PROBADO en OUKITEL (no hay dos sesiones del mismo ejercicio). **«Isquiotibiales»: FALLA** en la etiqueta del mapa (Espalda) con letra 1,3 y «Muy grande» (ZTE), y con 1,3, 2,0 y «Muy grande» (OUKITEL). Hallazgo extra: la cabecera «Últimos 7 / 7 anteriores» se parte a 1,3 y 2,0 (ZTE). |
| 4 Voz «sal» | PASA: ya no da «Salmón al horno»; devuelve «Galletas de soda» (acierto débil). |
| 5 Fotos | #5, #6 y #48: PASA (ES). **Miniatura de elevación lateral: FALLA** (fondo de gimnasio con rack; las fotos de la ficha tienen fondo gris liso; el agente asumió cuál era la miniatura nueva). Versión EN: NO PROBADO (la app sigue el idioma del sistema). |

Incidencia: al restaurar la letra Normal en el ZTE, una captura mostró «Gestionar mis datos». No se ejecutó nada ahí ni apareció un diálogo de borrado, pero no se puede descartar que el toque cayera en esa pantalla.
Restaurado en ambos: font_scale 1,0, letra Normal, TalkBack apagado (null / 0). Tema: ZTE Claro, OUKITEL Sistema.
