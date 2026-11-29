# Auditoría independiente de Come Feliz para Gemini (29 nov 2026)

**Para Marcos:** pásale a Gemini este enlace y la frase «Audita Come Feliz siguiendo este documento»:
https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/AUDITORIA_GEMINI.md

Si Gemini no puede abrir GitHub (el repositorio es privado), pídele a la PC que le exporte un ZIP de la rama y súbeselo.

**Para Gemini:**
- Eres el **tercer auditor**. Claude programa, ChatGPT ya auditó dos veces y tú revisas a ambos.
- **Solo lees y reportas.** No cambies código, imágenes ni configuración, y no actives servicios, cobros ni despliegues.
- Anota al principio el **SHA exacto** que auditaste.

## 1. Qué es la app

App de calorías y hábitos en español para los clientes de **Marcos Feliz**, «Coach de fitness y de transformación». Nunca es médico ni nutricionista, y nada es «garantizado».

| Pieza | Dónde está |
|---|---|
| App móvil y web | Expo SDK 57 / React Native, TypeScript. Código en `src/` (pantallas en `src/app`, lógica en `src/lib`, datos locales en SQLite `src/db`). |
| Servidor | Cloudflare Worker con D1 en `server/`. Rutas en `server/src/routes`, migraciones en `server/migrations`. |
| Programa de Marcos | «Central de Marcos» (Electron) en `coach-app/`. Chat cifrado, PDF y asistente Claude. |
| Builds de tienda | `eas.json` y `metro.store-stubs.js`. **Regla fija: RepDB nunca va en una build de tienda.** |

Mapa con diagrama: `docs/AUDITORIA_COMPLETA_CHATGPT.md` §1.

## 2. Tu tarea principal: verificar las correcciones de Claude

ChatGPT encontró problemas en dos informes:
- `docs/AUDITORIA_CHATGPT_RESULTADO.md` (P-AUDIT, sobre `21c97b8`);
- la auditoría extendida, en la rama `chatgpt/visual`: `docs/AUDITORIA_CHATGPT_EXTENDIDA_2026-11-29.md` (sobre `bb40dbd`).

Claude dice haberlos corregido en estos merges de la rama principal:
- **compras, planes y cuenta:** «Merge correcciones P-AUDIT: compras, planes y cuenta»;
- **lógica, interfaz y suplementos en revisión:** «Merge correcciones P-AUDIT: lógica, interfaz y suplementos en revisión»;
- **asistente, chat y privacidad:** «Merge correcciones P-AUDIT: asistente, chat y privacidad»;
- **lo nuevo de la auditoría extendida (E01–E12):** un merge posterior, si ya está en la punta.

Para **cada hallazgo** (P01–P06, T01–T10, D01–D02, S01–S06, L01–L09, V01–V05, B01, E01–E16) di:
- **Corregido / Parcial / No corregido / No aplica.**
- La evidencia: archivo y línea, y la prueba automática que lo cubre si existe.
- Si la corrección introduce un problema nuevo.

## 3. Revisión independiente (lo que nadie miró)

1. **Seguridad del servidor:** autenticación de cada ruta, firmas Ed25519 del programa de Marcos, límites de tamaño y de frecuencia, inyección SQL en D1, y que ninguna ruta devuelva datos de otra cuenta.
2. **Cifrado del chat y PDF:** que el servidor solo vea texto cifrado, cómo se troceó el PDF, la verificación SHA-256 en el teléfono, la retención de 90 días y el borrado con la cuenta.
3. **Asistente Claude:**
   - que las respuestas automáticas solo usen textos aprobados por Marcos;
   - que la crisis siempre alerte a Marcos;
   - que a Anthropic no se le envíen nombres ni contactos;
   - que esté apagado por defecto.
4. **Datos y respaldos:** migraciones de SQLite y D1, exportar e importar, deshacer, que no se pierda historial y que se conserven las compras.
5. **Salud y textos:** promesas, límites de proteína y agua, filtro de elegibilidad (no es evaluación clínica) y suplementos marcados «en revisión».
6. **Accesibilidad:** etiquetas de lector de pantalla, letra «Muy grande», contraste en claro y oscuro, y «Reducir movimiento».
7. **Imágenes:** las nuevas deben parecer **fotos reales**, no de juego. Revisa que cada foto de comida diga «Imagen ilustrativa» donde corresponde y que ninguna foto sugiera algo falso, como una bebida mostrada como fruta.
8. **Tamaño y rendimiento** de la app (imágenes pesadas, listas largas).

## 4. Cómo reportar

- **Archivo:** `docs/AUDITORIA_GEMINI_RESULTADO.md`. Si no puedes escribir en GitHub, entrégaselo a Marcos como texto o archivo y él lo pasa.
- **Una tabla por hallazgo:** ID (G01, G02…), gravedad (bloquea publicar / importante / menor), archivo:línea, qué pasa, cómo reproducirlo y arreglo propuesto.
- **Separa** lo que comprobaste leyendo código, lo que ejecutaste y lo que supones.
- **Al final:** dictamen corto. ¿Se puede pasar a pruebas privadas? ¿Qué bloquea la tienda?

## 5. Lo que no debes dar por probado

Compras reales, servidor de producción, TalkBack/VoiceOver en teléfono, paquete firmado de tienda y borrado real en el proveedor. Si no lo ejecutaste, dilo.
