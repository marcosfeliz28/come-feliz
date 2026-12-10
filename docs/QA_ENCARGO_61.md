# QA encargo 61: candidata-23

- **Compilación:** candidata-23 (cabeza 6c51f042, árbol 51b721a6), bundle verificado por SHA-256. `npm ci` real y `prebuild --clean`.
- **Resultado:** BUILD SUCCESSFUL en 26,3 minutos. El APK pesa 259 MB y trae 3 ABI: arm64-v8a, armeabi-v7a y x86_64.
- **Prueba:** en el ZTE, con la candidata-23 instalada sobre la app QA.

## Lo más grave primero
1. **Punto 2, FALLA:** en Ajustes, con letra Muy grande, «Reducir movimiento» se encoge a letra diminuta y se parte en «movimient / o». Pasa en claro y en oscuro; con letra Normal se ve bien.
2. **Aviso de accesibilidad:** con el visor de fotos abierto, el árbol de accesibilidad (`uiautomator dump`) sigue mostrando la lista de debajo, sin «Cerrar» ni flechas. Confirmar con TalkBack.
3. **Detalle:** el título «Reto de 28 días» sale sin serifa, a diferencia de Metas y las fichas.

## Resultados

| Punto | Resultado |
|---|---|
| 1. Barra vieja en Metas, Reto (guía, ejercicio, ejercicios) y Escanear | **PASA**: no aparece y no hay parpadeo |
| 1. Escanear sin permiso | **PASA**: el «Atrás» flotante funciona |
| 1. Escanear con cámara y en carga | **NO SE PUEDE** en este teléfono: la QA no declara el permiso, así que `pm revoke` no aplica. En el código, el «Atrás» está en los 4 estados. |
| 2. Ajustes | La marca, «‹ Atrás», las descripciones a todo el ancho y el pie corto: **PASA**. Con letra Muy grande: **FALLA** |
| 3. Perfil | **PASA**: con 9999, «Peso actual» sigue visible. No se guardó nada. |
| 4. Fotos de progreso | **PASA**: 3 imágenes sintéticas; siguiente, anterior y Atrás funcionan; FLAG_SECURE activo. Las fotos se borraron después. |
| 5. Versión completa y Arma tu plato | **PASA**: 20 de 20 cada una, en claro y en oscuro, sin «Algo salió mal» ni errores en logcat |
| 6. Foto con IA | **PASA**: el texto dice «estimados» |
| 7. Press de pecho en el piso | **PASA**: muestra sus fotos de inicio y final en el piso, sin el video de banco |
| 8. Maestro | **PASA**: 9 de 9 en la ronda 1, en el emulador qa52_F con un perfil sintético. Informe: `assets/ui/qa/encargo-61/MAESTRO/QA_61_MAESTRO.md` |

El ZTE quedó como estaba: letra Normal, español, hora automática, metas 2200/165/220/75 y Cena apagada.
Detalle y capturas: `assets/ui/qa/encargo-61/ZTE/`.

## Galería del 59 con candidata-23 (emulador)

Informe completo: `assets/ui/qa/encargo-61/GALERIA59/QA_59_GALERIA_c23.md` (750 JPG, 26,9 MB).

- NUEVO (repetir): «Compartir» en claro Normal muestra «Algo salió mal / Reintentar»; los otros 3 modos cargan bien.
- NUEVO (verificar): más pantallas con «Atrás» en lugar de «Come Feliz / Ver tu perfil» (210 frente a 186 en la 22): Ajustes, Metas, Guía, Ejercicios, Medidas.
- SIGUE: «No disponible» en las mismas 10 pantallas de diseño (chat, no encontrado, premium).
- Sin revisar a fondo: palabras partidas y textos cortados en oscuro y Muy grande.
