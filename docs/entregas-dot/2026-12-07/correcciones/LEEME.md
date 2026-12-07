# Come Feliz · Correcciones 19a / 19b / 39 / 58 / 59 / 62

Entrega privada para Claude. Los originales del ZIP se separaron por punto sin cambios. SHA-256 del ZIP: `7d5d95689ab10ea92900617edaf33cdc6721194008653c7598c32390c35192c5`. Las siete huellas internas del manifiesto se comprobaron antes de transferir.

## 19b: entregar para resolver, no pegar aún

Además de las comprobaciones del [checklist de tienda](CF-Correccion-19b-Checklist.md), la [redacción corregida](CF-Correccion-19b.md) deja dos decisiones pendientes frente a la auditoría de Claude:

1. **Google Play / Open Food Facts.** La auditoría indica no declarar «compartido», y permite valorar una declaración conservadora de las consultas como no vinculadas. El borrador marca tanto «recopilado» como «compartido», aunque el motor no adjunta un identificador de cuenta, compra ni dispositivo. No cambiar a un «No» categórico sin comprobar qué recibe OFF y cómo trata consulta e IP, su finalidad, su retención y si los datos quedan completamente disociados. [Definiciones oficiales de Google Play](https://support.google.com/googleplay/android-developer/answer/10787469).
2. **Apple / rastreo.** La auditoría pide limitar el rastreo a IDFA con ATT aceptado. El borrador marca además rastreo para ubicación aproximada, datos publicitarios e interacción por prudencia ante el mapa de `docs/TIENDAS.md`. Recopilación del SDK no equivale por sí sola a rastreo y el IDFA no es su único indicador: cotejar el binario, el comportamiento con ATT y, por categoría, si hay combinación con datos de terceros para publicidad o medición, o transferencia a intermediarios de datos. [Definiciones oficiales de Apple](https://developer.apple.com/app-store/app-privacy-details/) · [Declaración de AdMob iOS](https://developers.google.com/admob/ios/privacy/data-disclosure).

La [ficha 19a](CF-Correccion-19a.md) mantiene **Génesis Vargas, coach**, conforme a la aclaración posterior de Marcos; el uso de su imagen sigue condicionado a su permiso. Esta rama no publica en tiendas, no activa el correo y no integra ningún cambio en la app.
