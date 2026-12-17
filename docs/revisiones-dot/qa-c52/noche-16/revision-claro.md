# Revisión visual independiente · P314 · Tema claro

Se revisaron ocho láminas de 1080 × 1660, con seis capturas cada una. Equipo 9, ZTE. Equipo 10, OUKITEL. Los perfiles Normal, Grande y Muy grande usan Android 2,0. Las dos láminas gal se generan antes del cambio de escala, en 1,0 y Normal según device.py. No cuentan para la matriz a 2,0.

El orden de las seis tomas es Hoy, Entrenar, Suplementos arriba y desplazado, Mapa arriba y desplazado. En gal son dos de Antes de cambiar de teléfono y cuatro de Perfil. Las dos rutas se repiten entre equipos.

| Archivo | Dictamen visual | SHA-256 de la lámina |
|---|---|---|
| `9-Claro-Normal.jpg` | FALLA en el buscador, termina en «Nombre, ingrediente o». En Hoy y Entrenar, títulos y controles visibles legibles. Figura grande con botones debajo. | `9f3e46e3a596998ed09389fd14e17e59d9d322ef21bdeadc161c631cb6eef3c6` |
| `9-Claro-Grande.jpg` | FALLA en el buscador, falta «uso». Filtros del mapa bajo los iconos del sistema en la vista desplazada. «Registrar entrenamiento» pasa a dos líneas completas. | `b6bd21ae4ae007eb13cc4b53bfb98da69c393cd22eb7ded07dd62d057ceb389e` |
| `9-Claro-Muygrande.jpg` | FALLA en Hoy, el anillo corta «Sin regi / stros» en mitad de palabra. El buscador termina en «Nombre, ingrediente». En el mapa desplazado, los filtros quedan bajo la barra de estado. Se ve la figura y el botón Cuello. | `ab0d87cd85290da27d7d1119a14cc058c439e6d148f8c2a8bdd4a7e6ff12c744` |
| `10-Claro-Normal.jpg` | PASA en los fragmentos legibles de Hoy, Entrenar y búsqueda. Se lee el marcador completo. Diez rótulos frontales legibles, figura central muy pequeña. NO PROBADO el uso táctil ni el contenido oculto. | `d07d988c364a6e20edcfa41d41108c9246c6b0f28b5c199051298867170e923a` |
| `10-Claro-Grande.jpg` | FALLA en el buscador, falta «uso». Tras desplazar el mapa, la hora tapa parte de «Frente». Diez rótulos legibles, figura central pequeña. | `b4a2cf1581f9ea5f570afe499ee9f3eb7d529c1780b977956eab3df9c75fbe55` |
| `10-Claro-Muygrande.jpg` | FALLA en el buscador, termina en «Nombre, ingrediente o». «Sin registros» cabe en dos líneas. La barra inferior coincide con el borde bajo del botón «Ver detalle del día». El texto se lee, falta confirmar el acceso con desplazamiento. Diez rótulos frontales visibles. | `3b9a1a63e338b35edd3427bbc687dfb2c238195403dfd1c17ca8aba728955634` |
| `9-Claro-gal.jpg` | PASA visual parcial. Cuatro pasos de cambio de teléfono visibles entre las dos capturas. Perfil legible hasta dos opciones de objetivo. No se ve el final del formulario. | `bb37d31fa7e0da5cc81b759bedefee7fcc6469b2c6eb6a54f3843098b54dfe35` |
| `10-Claro-gal.jpg` | PASA visual parcial. El indicador gestual roza el cuarto paso en la primera toma, legible en la segunda. Perfil legible hasta el ritmo y comienzo del reparto de calorías. | `58252f55b4fda99e1d4af3b80060ad5168e32cf7076cfa42e44f72d1ef0ef92c` |

## Límites y repetición

El texto esperado es «Nombre, ingrediente o uso» (src/i18n/es.ts, línea 2538). Está incompleto en cinco perfiles de seis. La etiqueta Buscar ingrediente sigue visible. El panel negro de medición QA tapa parte de Suplementos en los seis perfiles, por lo que no se valida el área cubierta. No se atribuye el panel a producción. Las intersecciones de contenido desplazable con las barras se señalan para repetir en reposo y tras desplazar. No demuestran por sí solas que un control sea inaccesible.

Para repetir, usar los mismos perfiles sin panel de medición. Confirmar la frase completa del buscador, palabras enteras en el anillo, controles legibles y accesibles tras desplazarse. Probar los marcadores sobre el dispositivo antes de dictaminar su tamaño táctil. Estas láminas no demuestran estados de rutas protegidas ni presencia de la vista Espalda.

Privacidad. Se ven valores corporales del perfil QA, nombres públicos de los coaches, horas, iconos de notificación y contadores internos. No se ven fotos personales, nombres introducidos en perfil, correos ni identificadores de cuenta. Reservar las láminas para QA interna y retirar barras y contadores antes de una difusión externa.
