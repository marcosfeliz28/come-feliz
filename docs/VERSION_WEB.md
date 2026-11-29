# Come Feliz en el navegador (versión web)

Fecha: 25 de noviembre de 2026.

Es la MISMA app, empaquetada para que también abra en un navegador (Chrome, Safari, Firefox, Edge) en teléfono o computadora. No es una app aparte ni tiene servidor propio.

## Cómo se construye

```
npx expo export --platform web --output-dir web-dist
```

Eso crea una carpeta de archivos estáticos (`web-dist`). Para probarla en local hace falta servirla con cualquier servidor de archivos que devuelva `index.html` en las rutas que no existan (es una app de una sola página). Conviene que envíe las cabeceras `Cross-Origin-Opener-Policy: same-origin` y `Cross-Origin-Embedder-Policy: credentialless`, que usa la base de datos del navegador.

Desde el 29 de noviembre de 2026 «Retos y planes» y la biblioteca de ejercicios están encendidas en todas las versiones (dueño: «mantenla encendida así vamos viendo si hay más errores»), también sin `EXPO_PUBLIC_PLANS_PREVIEW`; el chat y la compra siguen apagados y el atlas 3D solo sale con `EXPO_PUBLIC_PLANS_PREVIEW=1`. Con `EXPO_PUBLIC_PLANS_PREVIEW=0` se apaga todo eso.

**Publicarla en un dominio es decisión del dueño. No se ha hecho: no hay ningún sitio publicado ni nada desplegado.**

## Qué funciona en la web

- Registrar comidas (búsqueda en el catálogo, porciones, recetas propias, comidas guardadas, copiar de otro día), metas, agua, peso, medidas, progreso, racha, ayuno, hábitos, revisión semanal y resumen del mes.
- Entrenar: mapa del cuerpo, biblioteca de ejercicios, rutinas propias, récords y comparación (en la versión de prueba, con los videos de demostración, que se reproducen en el navegador).
- Suplementos (lista y detalle), ajustes, privacidad, idioma español e inglés, modo claro y oscuro.
- Compartir tu día: la tarjeta se descarga como imagen (`come-feliz.png`).
- Diseño en computadora: el contenido se centra con un ancho máximo cómodo de leer; la barra de pestañas inferior también queda dentro de esa columna.
- Datos privados: se quedan en el almacenamiento del propio navegador (base de datos SQLite del navegador). No se añadió ningún servidor, estadística ni rastreo.

## Qué NO funciona en la web, y por qué

| Función | En la web | Motivo |
| --- | --- | --- |
| Escáner de códigos de barras | Muestra un aviso y lleva a buscar por nombre | Los navegadores no leen códigos de barras con fiabilidad. |
| Foto con IA | Usa el selector de archivos del navegador; sigue exigiendo consentimiento y plan | Sin cámara nativa. |
| Fotos para registrar luego y fotos de progreso | Avisan de que solo se guardan en la app del teléfono | Se guardan como archivos privados del teléfono. |
| Voz | Escribes el texto (o usas el dictado de tu computadora) | La app no graba audio. |
| Recordatorios y notificaciones | Se pueden elegir las horas, pero no suenan; la pantalla lo dice | Un navegador no puede despertar la página. |
| Compras (Básico, Plus, Coach, paquete de fotos) y canje de códigos | No hay compras: la pantalla dice que se compra en la app. Nunca se simula una compra | Las compras pasan por Apple y Google. |
| Cuenta con Apple o Google, llaves seguras del dispositivo | No disponible | Dependen del teléfono. |
| Anuncios | No se muestran | No hay anuncios en la web. |
| Atlas 3D de músculos | Se ve el mapa 2D | Usa componentes del teléfono. |

## Cosas a saber

- Los datos viven en ESE navegador de ESE aparato. Si borras los datos del sitio, se pierden; no se pasan solos al teléfono. Para llevarlos, usa la copia de seguridad de Ajustes cuando exista en ambos lados.
- Solo una pestaña a la vez puede usar los datos. Si abres una segunda, la app lo explica y pide cerrar la otra.
- Si se publica con `EXPO_PUBLIC_API_URL`, el servidor tendría que permitir ese dominio (CORS). Sin esa variable, la web no contacta ningún servidor propio. Decisión del dueño.

## Qué se probó

Prueba en navegador (Chromium con Playwright), NO en Android ni iOS: 60 pantallas, en tamaño teléfono (390×844) y computadora (1280×800), claro y oscuro, sin errores de consola, errores de página, peticiones fallidas ni desbordes horizontales. Las pantallas de chat, check-in y «mi plan» salen vacías a propósito porque esas funciones están apagadas en la tienda.
