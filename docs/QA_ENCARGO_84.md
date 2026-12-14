# QA encargo 84 · candidata 45 · ZTE Z2473

APK compilado desde `cand45` (beee1e85), sin caché, marcador `qa-compras-plan-demo` verificado. SHA-256: `022516beaca07eb941fcc9814ee674b7837daf781b54109ba2b1a0c8acaf93bb` (258.581.448 B). App QA solamente.

## 84.a Correo de diagnósticos y devoluciones: PASA
- Ajustes › Diagnóstico técnico › «Enviar reporte a Marcos» abre un `mailto:` con destinatario **`soporte@comefeliz.app`** (leído del intent: `dat=mailto:soporte@comefeliz.app?subject=…`). Se abrió el redactor de Gmail, **no se envió nada**, se salió con Atrás dos veces.
- En el código (`BRAND.contactEmail`, `src/config.ts`) es el mismo correo que usa el aviso de reembolso del plan.
- Límite: no recorrí la pantalla del reembolso en el teléfono; solo la fuente y el diagnóstico.

## 84.b Texto de «Borrar todos mis datos de este teléfono»: PASA
- Fila (Ajustes › Gestionar mis datos › Legal y ayuda): «Deja la app como recién instalada. Si no tienes cuenta vinculada, también borra lo que el servidor guarda de este teléfono.»
- Diálogo al tocarla (leído del árbol de accesibilidad; captura `borrar_dialogo_c45.png`): incluye «Sin cuenta vinculada, también se borra lo que el servidor guarda de este teléfono (reportes de fotos con IA y aviso de notificaciones). **Se conservan la clave anónima de este teléfono, para no perder tus compras, y los contadores diarios de fotos, que caducan a los 45 días.** Si en ese momento no hay conexión, la app lo vuelve a intentar sola…»
- No se pulsó «Continuar» ni «Guardar copia primero»: no se borró nada. Después reinstalé la C39 (`install -r`), así que el diálogo se cerró con el reinicio de la app.
- Límite: el servidor (`/delete-account`) no está desplegado con el texto nuevo; esto solo verifica la app.

## Estado del teléfono
C39 restaurada (22:41), español, claro, letra 1,0, TalkBack apagado.
