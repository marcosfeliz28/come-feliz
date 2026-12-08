# DeepSeek · D1 · 161–165

[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura UTC 2026-12-08T12:21:02.317Z. Candidata-18 `65185ba7`, extractos filtrados `e0ee3c10` resumidos con rangos de `aiConsent`, `deleteAllData` y `deviceDataPolicy`. No incluye flujos remotos, políticas publicadas, ni pruebas. No confundir ausencia de evidencia en los extractos con ausencia de implementación. El formato del modelo aún incluye separadores internos.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
161;Coherencia de política de privacidad;NO VERIFICABLE;P1;src/lib/aiConsent.ts:3-8;Solo hay comentarios de intención sobre consentimiento; no se adjunta el texto publicado de la política ni el comportamiento real completo;Falta texto de política de privacidad y trazabilidad entre declaraciones y flujos; M; Baja; Ninguno
162;Claridad de consentimientos;PARCIAL;P1;src/lib/aiConsent.ts:3-8 y src/lib/aiConsent.ts:12-15 y src/lib/aiConsent.ts:21-24;Se observa consentimiento explícito versionado ligado al proveedor con revalidación antes del envío; no se muestra el texto de los formularios ni su claridad;Revisar textos de consentimiento y su accesibilidad; S; Media; Ninguno
163;Minimización de datos;NO VERIFICABLE;P2;src/lib/deviceDataPolicy.ts:3-12;Solo se documenta exportación local CSV con confirmación y exclusión web; no hay inventario de datos recogidos;Falta inventario de datos y finalidad por campo; M; Baja; Ninguno
164;Derecho de eliminación;PARCIAL;P1;src/lib/deleteAllData.ts:19-24;Se observa borrado local de base ajustes archivos y almacén seguro; no se afirma ni se muestra borrado remoto ni de cuenta;Documentar y verificar flujo de eliminación remota y de cuenta; M; Media; Ninguno
165;Portabilidad de datos;PARCIAL;P2;src/lib/deviceDataPolicy.ts:3-12;Se observa exportación local a CSV con confirmación explícita y exclusión web; no se muestra cobertura completa de datos ni formato de exportación integral;Documentar alcance de exportación y probar cobertura de datos; S; Media; Ninguno
FIN D1-161-165.
```
