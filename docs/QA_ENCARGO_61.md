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

## C57 S con candidata-23: 56-B, 58 y 57

Informes completos en `assets/ui/qa/encargo-61/C57/` (QA_56_B_c23.md, QA_58_TELEFONO_c23.md, QA_57_c23.md, galería de 330 capturas y 3 videos). Comparado con la candidata-22:

- SIGUE (grave): la memoria crece sin parar: 157→812 MB en 82 min abriendo pantallas por enlace (teléfono de 1,9 GB); al cerrar baja a ~280 MB.
- SIGUE: arranque en frío lento, 9,2 s de media (22: 9,3 s).
- SIGUE: B-1 (filas «· USDA», combos sin foto), B-2 («no tiene grupo de alimentos» en vez de «faltan datos»), B-5 (ningún JSON de suplementos trae `checkedAt`, así que nunca sale «Revisado el»). B-7: CSV no se pudo abrir en el teléfono.
- SIGUE: B-0, la hora cambiada en la bienvenida no se guarda con «Ahora no».
- SIGUE: «Guardar» en Crear alimento abierto por enlace guarda pero no cierra ni avisa. Calorías «2,5» sin macros se guarda como 3 kcal sin aviso.
- SIGUE: el APK trae los permisos ACCESS_ADSERVICES_*.
- NUEVO: en Suplementos la barra sale al revés («COME FELIZ» a la izquierda, «‹ Atrás» a la derecha).
- NUEVO: B-11 «Repetir el reto» pide «Elige tu día 1»; el resumen dice «Series hechas: 0 de 314», que se ve raro.
- ARREGLADO: barra vieja en Metas, Reto, Ejercicios y Escanear (sigue en Compartir, Mis alimentos, Versión completa, Llave y «Antes de empezar»). Inicio con letra Muy grande ya se ve bien.
- Pasan: B-3, B-4, B-6, B-8, B-9, B-10; monkey 3×5000 sin cierres ni ANR. AB-1 pendiente (dos teléfonos).
