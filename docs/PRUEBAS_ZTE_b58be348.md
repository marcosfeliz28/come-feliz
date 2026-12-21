# Pruebas físicas en el ZTE: Come Feliz QA `b58be348`

Entrega de Claude PC a Dot, 21 dic 2026. Por orden de Marcos (12:55 RD), Dot es el único que toca el teléfono.
Resultado de cada punto: PASA / FALLA / NO PROBADO, con captura o salida. **Hoy todos están en NO PROBADO.**

## A. Archivo

| Dato | Valor |
|---|---|
| APK | `C:\Users\marco\Downloads\ZTE-b58be348\come-feliz-qa-b58be348.apk` |
| Tamaño | 258496484 bytes |
| SHA-256 | `8560da24f36cfa752f3762d32f06a3b02b2f02abfbb60c29a222b79c4a228663` |
| Commit fuente | `b58be348eb94b28e09c2690fdf146dfe67ebb9ab` |
| Paquete | `com.marcosfeliz.comefeliz.qa`, versionCode 1, versionName 1.0.0, target 36 |
| Procesadores | arm64-v8a y armeabi-v7a |
| Firma | Android Debug, certificado SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c` |
| Perfil | Variables del perfil `qa` de eas.json, compilado en esta PC con Gradle, sin EAS |
| Diferencia con el commit | `expo prebuild` cambió dos líneas de `scripts` en package.json (`android`, `ios`); no afectan a la app |

Comprobado solo en el archivo:
- Sin dirección de API: las llamadas propias al servidor quedan sin destino.
- El texto `come-feliz-server…workers.dev` SÍ aparece: es la base de los enlaces legales (`src/config.ts:54`). Abrirlos visita el servidor real.
- Chat apagado, compra de planes apagada y sin claves de RevenueCat. Los anuncios usan los identificadores de prueba de Google.
- Es una versión con contenido de vista previa: pueden verse pantallas de planes, sin compra.
- La búsqueda de alimentos y el escáner pueden consultar Open Food Facts por internet.

## B. Reglas

1. No tocar `com.marcosfeliz.comefeliz` (la app normal, instalada el 3 oct).
2. No desinstalar, no borrar datos, no restaurar respaldos.
3. No tocar enlaces legales, WhatsApp, correo, «Enviar informe», compartir ni compras.
4. Si Android o Google Play Protect muestra un aviso al instalar, lo decide Marcos. No apagar protecciones.
5. No volver a la versión anterior: esta añade un paso a la base de datos (dos índices de `workout_sets`, commit 60c1dfaa) y la vieja no está probada con esa base.
6. Parar y avisar si: la firma no coincide, el SHA no coincide, la instalación falla, los recuentos cambian o la app se cierra al abrir.

## C. Antes de instalar

1. **SHA del APK.** `Get-FileHash` debe dar el valor de la tabla A.
2. **Versión instalada.** Debe ser la candidata del 18 dic, SHA-256 `d5ba6d96f341bd3a8c3f356b456e9235bef87864ba1bb6b241276535fdb1156c`. La leí a las 12:49. Si cambió, parar.
3. **¿Datos sintéticos?** Claude PC NO sabe si los datos de la app QA son sintéticos: no los miró. Dot lo confirma. Si hay datos reales de Marcos, parar y preguntarle.
4. **Recuento inicial.** Abrir `comefeliz-qa:///diagnostics`, bajar al final y anotar la línea `qa-conteos · Series: N · Comidas: N`. Si la versión vieja no la muestra, anotar lo que sale en Ajustes → «Gestionar mis datos» sin tocar botones.
5. **Ajustes iniciales.** Anotar Apariencia y Tamaño de la letra de la app para restaurarlos al final.

## D. Instalar

6. **Actualizar encima:** `adb -s LZ0A56CODE3003563 install -r <APK>`. Espera `Success`. Sin `-d` y sin desinstalar.
7. **Fechas.** `firstInstallTime` de la app QA sigue en 2026-12-05 00:34:57 y cambia `lastUpdateTime`. La app normal no cambia (2026-10-03 17:16:33).

## E. Arranque y datos

8. **Primer arranque.** Llega a «¿Qué quieres hacer?» sin cerrarse ni quedarse en blanco. Aquí corre el cambio de la base de datos.
9. **Recuento final.** Series y comidas idénticas al punto 4.
10. **Cinco arranques en frío** (`am force-stop` solo del paquete QA y `am start -W`). Anotar `TotalTime` de cada uno; ningún cierre. No hay un límite acordado: solo se informa la medida.
11. **Volver del segundo plano** tres veces: conserva la pantalla y no se cierra.
12. **Errores.** Sin `FATAL EXCEPTION` ni ANR del paquete QA en logcat durante toda la sesión.
13. **Reinicio del teléfono** (opcional, solo si Marcos lo permite): la app abre y los recuentos siguen iguales.

## F. Mapa corporal (Entrenar → Mapa corporal)

14. **Tema claro.** Frente y Espalda; tocar al menos 6 zonas repartidas. El resultado corresponde a la zona y el número de ejercicios coincide con la lista.
15. **Tema oscuro.** Igual que el 14.
16. **Relleno de las miniaturas** (pendiente p328). Gris `#D2D2D6` en claro y en oscuro, sin verde oscuro. En el Registro consta que la comprobación física no se hizo.
17. **Encuadre.** Al menos 10 ejercicios distintos: cabeza, pies y equipo completos. Antes solo se comprobó el curl con barra.
18. **Filas sin foto.** Si aparece alguna, el texto queda alineado con las demás (7d44ebed). Si no hay ninguna, NO PROBADO.
19. **Título del resultado** (pendiente p323). No queda debajo de la barra de estado (423f8342).
20. **Ida y vuelta.** Abrir una ficha desde el Mapa y volver con Atrás: conserva la zona y la posición. Si no la conserva, describirlo; no hay criterio escrito.

## G. Letra grande

21. **Muy grande, dentro de la app** (Ajustes → Tamaño de la letra). Revisar Hoy, Registrar comida, Entrenar, Mapa y Mi plan: nada cortado ni encimado, y todo se puede desplazar.
22. **«Sin registros» en Tu Día** no parte la palabra (p314; ya pasó en ZTE, solo es regresión).
23. **Restaurar** la letra anotada en el punto 5.

## H. «Mi plan» apagado

24. Abrir `comefeliz-qa:///my-plan`. Espera el título «Tu plan aparecerá aquí» y «Podrás ver aquí el plan de tu coach cuando el servicio de coach esté activo.» Sin carga infinita ni pantalla en blanco.
25. Volver, reabrir y repetir en oscuro: igual, sin datos de ningún plan.

Esto NO demuestra el arreglo de p333 (cambio de cuenta).

## I. Pendientes del Registro

Con el teléfono y sin activar nada:

26. **TalkBack en el Mapa** (p214, p312, p314, p328): Marcos o una persona escucha que cada zona dice su nombre y número de ejercicios.
27. **TalkBack en el visor de fotos** (p315): el foco no sale al fondo. Usar solo fotos de prueba; si no hay, NO PROBADO.
28. **Galería y letra cruzada** (p312): el Registro no da un paso exacto. Dot aplica el que usó en el encargo del 16 dic o lo deja en NO PROBADO.
29. **Meta vigente por fecha** (p136): cambiar la meta hoy no cambia la de días anteriores. Escribe datos: solo si el punto 3 confirma que son sintéticos, y dejando la meta como estaba.
30. **Títulos sin nombres técnicos** (p179): ninguna pantalla visitada muestra códigos internos.
31. **Clics del encargo 51** (p198): peso fuera de rango avisa sin guardar; Escanear sin permiso de cámara explica qué hacer; Permisos y «Ejercicio anterior» responden.

En p136, p179 y p198 el Registro dice «falta probar en el ZTE» desde el 8 y 9 dic. Si Dot ya los probó después, basta con citar esa evidencia.

## J. Cierre

32. Restaurar apariencia y letra, apagar TalkBack y comprobar que todo quedó como en el punto 5.
33. Recuento final de nuevo. Si el punto 29 u otro escribió datos, explicar cada diferencia.
34. Informe con PASA / FALLA / NO PROBADO por número, capturas y logcat del paquete QA. Revisar que las capturas no lleven datos personales.

## K. Fuera de esta prueba: NO PROBADO

- p333, cambio de cuenta en «Mi plan»: necesita chat o planes activos y un servidor de prueba.
- p330, macros del plan al arrancar con una cuenta vinculada: misma razón.
- p314, aspecto del contenido protegido y bloqueo con plan activo.
- Chat, compras, renovación, cupo semanal y avisos de fin de plan.
- p157 (resumen al terminar el reto) y p177 (recordatorio a los 30 días): necesitan esperar días o cambiar la fecha del teléfono; no cambiarla.
- Avisos push reales, servidor real, Central `.exe` y restaurar el respaldo.
- Arranque en 16 KB: este ZTE usa páginas de 4096.
- iPhone, OUKITEL y Motorola.
- El AAB firmado: este APK es de prueba y no lo sustituye.
