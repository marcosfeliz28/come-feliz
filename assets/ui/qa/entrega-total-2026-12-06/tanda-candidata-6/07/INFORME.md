# Come Feliz · Candidata 6 · Tarea 7 · Arranque oscuro y primer uso

- Fuente exacta: **6c3dc7218b54c9a8ade13c8283242f2167acce00**, HEAD limpio para archivos versionados.
- Export Expo web local completado (Metro, 2580 módulos); paquete-lock idéntico al entorno de dependencias usado. SHA-256 del bundle de entrada: `2530283fffb8641a7331d532fcfd84d270812f44be1b9f97d8bb66b1f95b604d`.
- Superficie: Microsoft Edge en Windows, orígenes loopback independientes, contexto oscuro comprobado por `prefers-color-scheme`, SQLite con aislamiento del navegador, 390×844 (inglés) y 320×720 (español) simulados. Archivos JPEG capturados de la aplicación en vivo; ninguna maqueta ni imagen generada. Sin cuenta real, compra, publicación, instalación, APK, ZTE ni cambio en el repositorio compartido.

## Qué pasó

1. 390 EN: Inicio de invitado abrió. Registrar → bienvenida → Empezar → paso 1. Intentar avanzar vacío bloqueó el avance; completé datos ficticios (sin nombre, 1990, 5 ft 8 in, 160 lb) y confirmé mayoría de edad. Avancé por actividad, objetivo de mantenimiento y resumen (paso 4 de 4). Guardó en el entorno local de QA y abrió **Registrar /log**, no Inicio. No aparecieron errores en consola durante el recorrido.
2. 320 ES: Inicio, Registrar, pantalla de bienvenida, Empezar y Paso 1 de 4 confirmados; el formulario sigue siendo navegable al hacer scroll. No repetí el guardado completo en ES.
3. Arranque: en la corrida 390 se vio el documento todavía vacío a 306 ms con la meta inicial `#183E33`, y componente montado con tema oscuro `#10201B` a 1375 ms. En la recarga de 320 se vio vacío a 116 ms, montaje a 369 ms y meta oscura a 385 ms. Son muestras locales puntuales, no promedio ni prueba visual de un destello blanco en pantalla. No había un indicador de espera visible antes del montaje.

## Hallazgos y corrección propuesta

- **P2, arranque web:** no hay fondo temprano explícito en el HTML ni estado de carga visible (layout devuelve null; el splash nativo es no-op en web). Fijar el fondo y meta iniciales antes de cargar el JS mediante CSS/media query del shell web, y mostrar estado accesible «Cargando Come Feliz…», respetando movimiento reducido y sin cambiar el splash nativo. Ensayar además con caché fría, almacenamiento lento y sin red.
- **P2, orientación:** la bienvenida muestra únicamente «Empezar» o «Get started»; no ofrece Volver/Inicio visible. La web permite usar el botón del navegador, pero una persona que entre por enlace directo no tiene una salida explícita dentro de la pantalla. Propuesta: volver al origen seguro, con Inicio como fallback, sin forzar formulario para Macros invitado.
- **P2, barra web / para el frente de navegación:** los nombres accesibles son completos, pero visualmente 390 EN muestra `Mac…`, `Co…` y `M…`; 320 ES muestra `Ma…`, `Ejerci…`, `Regist…`, `Pla…` y Coach sin texto visible (Más completo). Revalidar ancho real y espacio de ícono/padding, sin cambiar «5 + Más» ni «Registrar» sin autorización. No extrapolar al APK o ZTE.
- **P3, validación:** al enviar paso 1 vacío aparecen dos mensajes de mayoría de edad y «Check this value» genéricos en otros campos. Recomiendo un error por campo con formato/ejemplo concreto y enfoque al primer inválido.

## Evidencia visual verificada

- `CF-C6-T7-390-inicio.jpg`: Inicio oscuro, inglés, 390×844.
- `CF-C6-T7-320-inicio.jpg`: Inicio oscuro, español, 320×720.
- `CF-C6-T7-bienvenida-320x720-recorte.jpg`: bienvenida a 320; solo recorte de los bordes del marco QA.
- `CF-C6-T7-paso1-300x720-recorte.jpg`: formulario sin completar; el marco auxiliar estrechó su ancho en esta captura a 300 px tras guardar evidencia, así que no se etiqueta como captura de 320. Los controles se habían verificado por DOM a 320 px. Los JPEG originales del marco se conservan localmente.
- Final Registrar corroborado por DOM /log y consola sin errores, no incluyo JPEG del final porque el archivo de esa captura no quedó guardado de manera verificable.

