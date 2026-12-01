# SW-5 · Revisión defensiva de código

Fecha: 1 de diciembre de 2026. Base: `f2ff36dc`. Alcance leído: `src/`, `server/` y `coach-app/`.
No se usaron datos reales, sistemas ajenos, exploits ni pruebas ofensivas.

## Corrección objetiva

`server/scripts/plans-signing-key.mjs` imprimía la clave privada Ed25519 completa en la consola. Eso podía dejar el
secreto en capturas, registros del terminal o automatizaciones, aunque el comentario pidiera no guardarlo en Git.
Ahora el script:

- exige `--private-out <ruta-segura>`;
- crea un archivo nuevo (`wx`) para no sobrescribir una clave existente;
- solicita modo `0600` y nunca imprime el valor privado;
- imprime únicamente la clave pública;
- tiene una prueba de proceso que comprueba salida, archivo y no sobrescritura.

Los dos procedimientos que mostraban el comando se actualizaron. La clave real ya desplegada no se leyó ni se rotó.

## Revisado sin cambio

- Las claves de identidad y chat del teléfono usan `expo-secure-store` con acceso limitado al dispositivo.
- Las páginas del servidor y la Central insertan datos variables con `textContent`, no con HTML ejecutable.
- Los encabezados de sesión se interpretan como `Bearer` estricto y no se registran tokens completos.
- Los registros de servidor revisados contienen eventos y conteos, no fotos, mensajes, claves ni cuerpos de autorización.
- La Central mantiene las claves en el almacén protegido del sistema; no se cambió Electron 45 ni ese flujo.
- Los usos de `Math.random()` restantes generan identificadores locales de interfaz o nombres temporales, no sesiones,
  claves criptográficas ni autorizaciones.

## Pendiente o dependiente del entorno

- Revisar tráfico y permisos de AAB/IPA firmados en un dispositivo dedicado; no se construyeron ni instalaron.
- Ejecutar una revisión externa de dependencias cuando Marcos autorice red/créditos y exista una política de actualización;
  este trabajo no lanzó un escaneo de pago ni actualizó paquetes.
- Probar en lector de pantalla y teclado los recorridos completos. Las pruebas automatizadas cubren roles y etiquetas,
  pero no sustituyen VoiceOver/TalkBack ni el uso real de la Central.
- Confirmar retenciones, declaraciones de privacidad y categorías de salud con el abogado y las consolas vigentes.

## Comprobación

La entrega requiere `npx tsc --noEmit`, `npx eslint . --max-warnings=0`, `npx jest` y una exportación limpia seguida de
`npm run verify:store`. Los resultados reales quedan en la constancia de la sala; los avisos conocidos de Expo/Jest
no se presentan como fallos de esta corrección.
