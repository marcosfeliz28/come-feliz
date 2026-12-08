# DeepSeek · D1 · 166–170

[Conversación](https://chat.deepseek.com/a/chat/s/636435ce-2d1c-4281-8709-5f340c3bbd51). Captura 2026-12-08T12:21:34.902Z. Candidata-18 `65185ba7`, extractos cribados `e0ee3c10`. Alcance: manifiesto, ATT y Ads en código, no binario de tienda. El veredicto original no incorpora L1-11 en la columna de duplicado; 168–170 deben contrastarse allí, no son aprobaciones o defectos nuevos. Hay separadores internos.

```text
id;bloque;estado;prioridad;evidencia;hallazgo;solución;esfuerzo;confianza;id_previo
166;Protección de menores;NO VERIFICABLE;P1;app.config.ts:64 y app.config.ts:74;Hay privacyManifests y NSPrivacyTracking true pero no se muestra tratamiento de edad ni consentimiento parental;Falta flujo de verificación de edad y política de menores; M; Baja; Ninguno
167;Normativas de mercados objetivo;NO VERIFICABLE;P2;app.config.ts:225 y package.json:81;Se observan ATT y script verify:store pero sin textos de mercado ni matrices normativas;Falta matriz de mercados objetivo y requisitos por región; L; Baja; Ninguno
168;Declaración de SDKs y rastreadores;PARCIAL;P1;app.config.ts:225 y app.config.ts:232 y package.json:38 y package.json:47;Se listan expo-tracking-transparency y react-native-google-mobile-ads con ATT y NSPrivacyTracking true; no se muestra privacyManifests completo ni inventario de rastreadores;Completar inventario de SDKs y revisar privacyManifests; M; Media; Ninguno
169;Coherencia con declaraciones de tienda;NO VERIFICABLE;P1;app.config.ts:64 y package.json:81;Existe privacyManifests y verify:store pero no se adjuntan declaraciones publicadas en tienda ni binario firmado;Falta capturas de fichas de tienda y binario para conciliar; M; Baja; Ninguno
170;Riesgos de publicidad contenido médico copyright o IA;PARCIAL;P2;app.config.ts:232 y app.config.ts:241 y src/lib/aiConsent.ts:12-15;Se observa SDK de anuncios con delayAppMeasurementInit y consentimiento de IA versionado; no hay evidencia de políticas publicadas ni propiedad de medios ni revisión de afirmaciones médicas;Documentar política publicitaria y revisar contenido generado por IA; M; Media; Ninguno
FIN D1-166-170.
```
