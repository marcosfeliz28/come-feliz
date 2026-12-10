# QA galeria encargo 59 - candidata-23 (e61)

Captura: 280 pantallas x 4 modos (claro/oscuro x normal/muy grande), 750 PNG -> 750 JPG 540 px (26.9 MB). Comparado con la galeria de la candidata-22 (e59\E\raw, solo lectura).

## Hallazgos (lo mas grave primero)
1. NUEVO - Pantalla compartir (share_claro_normal): muestra "Algo salió mal" y "Reintentar" en vez de la tarjeta. Solo en claro normal; los otros 3 modos de share cargan bien. Puede ser fallo transitorio del arranque en frio: repetir antes de dar por bueno.
2. NUEVO/A VERIFICAR - Cabecera "Atrás": 210 pantallas empiezan por "Atrás" frente a 186 en la 22. En la 23 varias pantallas (ajustes, metas, guia, ejercicio, ejercicios, habitos, medidas, mis alimentos...) muestran "Atrás" arriba a la izquierda en lugar de "Come Feliz / Ver tu perfil". Revisar en la plancha claro_normal.
3. SIGUE - "No disponible" en las mismas 10 pantallas que la 22: chat (claro/oscuro normal), no-encontrado (4 variantes) y premium (4 variantes). El reintento en caliente no lo quita (nodisp.log: 10 casos con nodisp=1 tras reintento).
4. SIGUE - Secuencias "&#983361;" en el volcado de texto: aparecen en 197 pantallas en la 23 y 178 en la 22. Igual que antes; probablemente icono sin renderizar en el volcado, no verificado en pantalla.
5. CAMBIO DE CONTENIDO (no bug confirmado): "Gestionar mis datos" aparece en 2 pantallas en la 23 y 4 en la 22 (ajustes). Hoy cambia el saludo por hora (normal). Textos de foto y pedir comida ligeramente distintos.
6. No verificado - palabras partidas ("movimient / o") y textos cortados: solo revision visual en planchas a baja resolucion; no se aprecian cortes claros en claro_normal. Oscuro y muy grande no revisados en plancha.

Planchas: e61\E\plancha_claro_normal.png, e61\E\plancha_oscuro_normal.png.
