# Ficha de tienda 1.0 · cruce funcional contra ES/EN

Cotejo documental de [la ficha editorial](FICHA-TIENDA-FINAL.md), `src/i18n/en.ts` blob `fb458325` y `src/i18n/es.ts` blob `e71214cf`. Los textos indican qué está contemplado; no demuestran que esté habilitado o funcione en la versión firmada.

| Promesa | Evidencia EN / ES | Decisión antes de subir |
|---|---|---|
| Comida dominicana y latina (mangú, moro, habichuelas) | 1125 / 1123, base dominicana; 1332 / 1330, mangú. La matriz validada conserva IDs de moro y habichuelas. | Mantener los ejemplos solo si los tres aparecen en una búsqueda en el catálogo de la build pública. Existencia no implica validar sus porciones. |
| Registrar comidas, calorías y macros; elegir porción | 486 / 484, elegir porción; 510 / 508, calorías y macros; 623 / 621, cantidad en g. | Mantener, condicionado a confirmar un alta de comida y su resumen en el firmado. |
| Guardar comidas y crear/reutilizar recetas | 562 / 560 y 2247 / 2245, comidas guardadas; 938 / 936, receta. | Mantener si el recorrido completo permite volver a añadir una receta y comida guardada. |
| Escanear códigos con conexión | 670 / 668, 681–682 / 679–680 y 2360 / 2358. | Probar un código conocido y un error sin conexión. No anunciarlo en web; la ficha es para app móvil. |
| Dictado del teclado | 688 / 686; 2363 / 2361. | Mantener como función del teclado del sistema cuando está disponible. Propuesta de precisión: «o, si tu teclado lo permite, dicta una entrada» / «or start an entry with keyboard dictation, if available». No prometer grabación o transcripción propia. |
| Rutinas, series y marcas personales | 1676 / 1674 y 1827 / 1825; 175 / 173, marcas. | Probar crear rutina y anotar serie sin compra o cuenta en cada build de tienda. No prometer reproducción de video. |
| Agua, peso y metas | 230 / 228, agua; 959 / 957, peso; 1181 / 1179, metas. | Mantener, con registro y persistencia verificados en firmado; no implica consejo médico. |
| Consultar historial | 501 / 499: gratis, últimos 7 días; Basic, historial completo. | La ficha no promete «completo», pero para evitar confusión propongo «revisa tus registros recientes» / «review your recent entries». No anunciar una compra inactiva. |
| Español e inglés; audiencia adulta | Existen ambos archivos de traducción; la audiencia 18+ está documentada como editorial en la ficha. | Verificar ambos idiomas, truncados y textos sin traducir; no anunciar control de edad ni clasificación de consola confirmada. |

No encontré en la ficha una promesa de chat, planes/retos, compras, anuncios, foto IA, videos o sincronización. **NO PROBADO** en AAB/IPA, ni consola o dispositivo. No edité la ficha ni cambié requisitos.
