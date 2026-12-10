# Fotos de progreso ocultas en «Apps recientes» de Android (L3-41)

Fila L3-41 de `docs/DECISION-FINAL-PROPUESTAS-2026-12-08.md` (CL-061). Criterio: **protección solo mientras esas pantallas
están abiertas.**

**Estado: A VERIFICAR en la PC.** Aquí no hay SDK de Android ni teléfono: el código no se ha compilado ni probado en un
aparato. Las pruebas de jest solo cubren la parte de JavaScript (cuándo se enciende y se apaga).

**Nota para QA:** Chequeo, Fotos de progreso y Exportar datos salen en negro en las capturas a propósito (`FLAG_SECURE`, privacidad de las fotos del chequeo, L3-41); no es un fallo. Para comprobarlo, con la pantalla abierta: `adb shell dumpsys window | grep -E "mCurrentFocus|FLAG_SECURE|SECURE"` (debe aparecer `FLAG_SECURE`) y mira el árbol de la interfaz con `uiautomator dump`.

## Qué hace

- Android tiene una marca de ventana, `FLAG_SECURE`. Mientras está puesta, la vista de «Apps recientes» muestra una tarjeta en
  blanco (o gris) en vez del contenido. Además, las capturas y las grabaciones de pantalla de esa pantalla salen en negro.
- La pone un módulo nativo propio y pequeño, `modules/secure-screen`, con dos funciones: `enable` y `disable`. Hacen lo mismo
  que `preventScreenCapture` y `allowScreenCapture` de `expo-screen-capture` 57.0.4.
- **No pide ningún permiso nuevo.** No se usó la librería `expo-screen-capture`. Su manifiesto añade `READ_MEDIA_IMAGES` y
  `DETECT_SCREEN_CAPTURE`. Además, en Android 14 o más registra un detector de capturas para toda la app, y bloquear ese
  permiso la haría fallar al arrancar.
- La marca se enciende al **entrar** en cada una de estas pantallas y se apaga al salir (`useFocusEffect`, en
  `src/lib/secureScreen.ts`):
  - **Fotos de progreso** (`src/app/progress-photos.tsx`);
  - **Chequeo semanal** (`src/app/checkin.tsx`), que puede llevar fotos;
  - **Exportar mis datos** (`src/app/export-data.tsx`), que enseña la vista previa de las fotos.
- Se cuentan las pantallas que la piden. Al pasar de Fotos de progreso a Exportar mis datos no se apaga entre las dos. Se
  quita cuando sale la última.
- En iPhone y en la web no hace nada.

## Cómo lo comprueba la PC

Hace falta **una compilación nativa nueva** (development o preview). Una actualización OTA no basta, porque el módulo es
nativo. Antes de probar, confirmar que la compilación lo incluye:

```powershell
npx expo-modules-autolinking resolve -p android | Select-String secure-screen
```

Prueba en el ZTE, con capturas de cada paso:

1. Abrir **Progreso › Fotos de progreso** (con al menos una foto). Pulsar el botón de apps recientes. La tarjeta de Come
   Feliz sale **en blanco**, sin la foto.
2. Volver a la app, salir a **Progreso** y pulsar otra vez apps recientes. La tarjeta muestra **el contenido** de Progreso.
3. Lo mismo con **Hoy › Chequeo semanal** (con una foto elegida) y con **Ajustes › Tus datos › Exportar mis datos**.
4. Desde Fotos de progreso, tocar **«Guardar todas»** (abre Exportar mis datos), volver atrás y salir. Sigue en blanco
   mientras alguna de las dos está delante, y se ve el contenido al llegar a Progreso.
5. Una captura (encendido + bajar volumen) en Fotos de progreso sale **en negro** o el sistema avisa de que no se puede.
   Es lo esperado.
6. En cualquier otra pantalla (Hoy, Registrar, Ajustes) las capturas y las apps recientes funcionan como siempre.

Con adb, para el informe:

```powershell
adb shell dumpsys window | Select-String -Pattern "mCurrentFocus|FLAG_SECURE|SECURE"
```

Con Fotos de progreso delante, la ventana de Come Feliz lleva `SECURE` entre sus banderas (`fl=` o `flags=`). En Progreso,
no la lleva.

**Aviso para Maestro y las capturas de QA:** las capturas automáticas de esas tres pantallas salen en negro en Android. No
es un fallo. Hoy ningún flujo de `.maestro/` hace capturas en ellas.
