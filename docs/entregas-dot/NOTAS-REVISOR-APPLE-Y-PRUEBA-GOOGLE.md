# Come Feliz 1.0 · notas para el revisor y prueba cerrada

Borradores editables, no enviados. Base: `docs/PAQUETE_TIENDA_1.0.md` y cola `b7929766`. Probar en el binario firmado que se entrega; no ofrecer un acceso que solo existe en QA.

## App Review (EN, pasteable after verification)

Come Feliz lets adults log meals, view daily calorie and macro goals, and track their workouts and progress. To test the core flow, open Today, register a sample food, confirm its portion, and return to the diary. Then open Training, log a sample set, and check the Progress tab. Barcode scanning requires an internet connection; manual food entry is an alternative.

The production 1.0 build does not enable coach chat, coach plans, or coach purchases. “Mi plan” (My Plan) is not an entry point in this production build. Please review the features actually included in the submitted version. [Before submission: replace this note with exact access instructions if the signed build requires sign-in, and list any non-coach in-app products only if configured and available for review.]

**Nota interna:** en la build `.qa` con perfil `qa-compras` y candidato con la fila habilitada, el caso previsto para QA es **Entrenar → Mi plan → demo**. No ofrecer esa ruta como presente ni pedir que aprueben una build de tienda así. Si el binario firmado encierra funciones en cuenta, generar credenciales demo dedicadas sin datos reales y ponerlas **solo** en App Store Connect; nunca en repo ni chat. Si no exige cuenta, marcarlo solo tras confirmar el binario.

## Google Play · invitación de prueba cerrada (ES)

> Te invitamos a probar Come Feliz en Android. Entra con la cuenta de Google autorizada en el enlace que te indiquemos y acepta participar. Luego instala la app desde Google Play.
>
> Prueba registrar una comida de ejemplo, cambiar su porción, verla en el Diario y anotar una serie de entrenamiento. Si algo falla, envíanos la pantalla, el paso, tu versión de Android y lo que esperabas ver. No incluyas información personal en las capturas. Chat y compras de planes del coach no forman parte de esta versión.

No se envía hasta tener pista, enlace de participación, canal de comentarios y lista de tester autorizada. Si la cuenta personal se creó después del 13 de noviembre de 2023 y Play Console aplica el requisito documentado, conservar **12 probadores inscritos de forma continua al menos 14 días** antes de solicitar acceso a producción; no afirmar que eso concede aprobación automática. Si existen restricciones, registrar instrucciones exactas en **Acceso a la app**. Usuarios semilla y credenciales no creados. Publicación, acceso y recepción de invitaciones: **NO PROBADO**.

[Apple · App Review](https://developer.apple.com/app-store/review/guidelines/) · [Google · pruebas de cuentas personales nuevas](https://support.google.com/googleplay/android-developer/answer/14151465)
