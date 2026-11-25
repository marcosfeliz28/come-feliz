# H8 · Criterios de integración

Rutas cotejadas en Claude: `(tabs)/settings.tsx`, `profile.tsx`, `privacy-info.tsx` y `diagnostics.tsx`. Los permisos aparecen como estados dentro de funciones y Ajustes; no existe una ruta independiente `permissions.tsx`.

- Mantener texto de uso a 16 px o más, controles de 48 px en la muestra y estados que no dependan solo del color.
- Perfil: validación, error y guardado deben conservar la lógica existente.
- Privacidad: distinguir datos locales, acciones solicitadas por la persona y servicios externos. Incluir búsqueda de texto, informes de IA y avisos del coach por Expo/Apple/Google.
- Diagnóstico: dejar claro que corre en el teléfono y que compartir es voluntario.
- Permisos: mostrar permitido, denegado y no solicitado; cada denegación ofrece alternativa o acceso a Ajustes.
- Accesibilidad: respetar tamaño de texto y movimiento reducido del sistema; no animar interruptores si está reducido.
- La maqueta no ejecuta permisos, respaldo, diagnóstico ni guardado; Claude debe conectar y probar.
