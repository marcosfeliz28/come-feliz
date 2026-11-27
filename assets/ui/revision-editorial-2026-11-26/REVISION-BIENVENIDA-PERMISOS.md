# Bienvenida editorial y guía de permisos · candidata

Diseño editable: `bienvenida-editorial.html`. Imágenes para Marcos: `renders/bienvenida-{welcome,permissions}-{light,dark}-{390,320}.png`: ocho vistas, cuatro de 390 × 844 y cuatro de 320 × 700. Ninguna captura sustituye texto o controles en código.

Reutiliza solo fotos originales aprobadas: `aprobados/06-caminata.png` (blob `bd742470cff6e870eb74caa19cda049c520cfeea`) para la portada, con persona caminando en República Dominicana; `aprobados/10-ajustes-objetos.png` (blob `58b96db964696156c64427d628b4880733c57401`) para privacidad. Tipografía local Source Serif 4 en titulares e IBM Plex Sans en interfaz. Mismo vocabulario material de los diseños editoriales: bosque/crema/terracota, bordes finos, fotografía natural, iconos vectoriales. No se compraron ni generaron imágenes nuevas.

## Cotejo con la app actual

En `src/app/onboarding.tsx`, el paso 0 muestra `PlansWelcome` solo con `FEATURES.plansPreview`; en otro caso usa la bienvenida simple. `PlansWelcome` permite elegir `plans` o `today` y no muestra pestañas antes de guardar el perfil. La portada aquí propone rediseñar esa elección con la foto 06 y dos tarjetas. El titular y los resúmenes son **copy propuesto**; Claude debe conservar o aprobar una traducción final antes de implementar. El nombre completo configurado para coach es `Marcos Feliz`, y las cadenas actuales nombran el plan con Marcos.

La tercera pieza, guía inicial de permisos, **no existe hoy como paso global**. Las solicitudes reales son contextuales: cámara en escáner/fotos, micrófono en audio de chat, avisos al habilitar recordatorios. La vista candidata explica esa pauta y su botón Continuar no solicita permisos. No convertirla en una solicitud global ni instalarla en onboarding sin decidir primero el flujo. En Registrar por voz la app usa dictado del teclado o texto; la mención del micrófono aquí se refiere únicamente al audio del chat.

## QA

El supervisor rechazó un primer pase por letra pequeña y selección predeterminada falsa. La versión final deja ambas opciones vacías, como `path=null` en el código, fija lectura en 16 px y botón de 48/50 px, y añadió las dos vistas de 320 que faltaban. Abrí las ocho capturas: a 390 y 320 se ven rostro, foto, ambas opciones y CTA de bienvenida, y las tres categorías, CTA y nota de permisos. Verifiqué cabeceras/dimensiones y las dos fotos aprobadas. Contraste calculado de texto principal 11.55:1 en claro y 14.34:1 en oscuro; texto atenuado 4.97:1 y 8.93:1; títulos terracota 5.01:1 y 7.31:1. Un agente independiente revisa cada PNG final según `assets/ui/COME-FELIZ-IMAGE-AUDIT.md`.

Reexporté las ocho vistas desde el HTML con Chrome sin sustituir los entregables: la comparación de píxeles con cada PNG final dio coincidencia exacta en los ocho casos. El auditor independiente dio PASS **visual de archivo** a cada PNG y confirmó que las dos fotos coinciden byte a byte con sus blobs Git; no verificó procedencia anterior a Git ni interacción de la maqueta. El pase de auditoría y la reexportación costaron 0 créditos.

Pendiente: revisión de Marcos, comportamiento real de radio/continuar, traducciones, texto ampliado, lector de pantalla y prueba en teléfono. Estas son filas 092–094 del programa de 100, no aprobación ni integración.
