# QA de iPhone y compilación firmada

Checklist operativo para probar Come Feliz en un iPhone y revisar el artefacto firmado antes de enviarlo a una tienda. No crea builds, no publica, no cobra y no requiere datos reales de Marcos.

## Alcance y reglas

- Registrar en la evidencia: commit, perfil EAS, número de build, modelo de iPhone, versión de iOS, idioma, tema, tamaño de texto y fecha.
- Usar un perfil de prueba vacío y datos ficticios. No importar respaldos, fotos, medidas, compras ni credenciales reales de Marcos.
- Usar únicamente cuentas sandbox/TestFlight y productos de prueba. No efectuar cargos reales.
- No copiar claves, tokens, identificadores publicitarios ni datos personales a capturas, videos o informes.
- `preview` es una distribución interna: incluye `EXPO_PUBLIC_PLANS_PREVIEW=1` y `EXPO_PUBLIC_INCLUDE_REPDB=1`. Sirve para QA, pero **no acredita** el contenido del paquete de tienda.
- `production` es el perfil firmado de tienda: usa `autoIncrement` y no define esas dos variables en `eas.json`. Antes de compilar, comprobar también el entorno `production` de EAS y ejecutar `npm run verify:store`.
- Si el resultado no se observó en el iPhone o en el IPA firmado, marcarlo `NO VERIFICADO`; no inferirlo desde web o desde una prueba unitaria.

## 1. Preparación sin publicar

- [ ] Confirmar que el checkout está limpio y anotar `git rev-parse HEAD`.
- [ ] Ejecutar `npx tsc --noEmit`, `npx eslint . --max-warnings=0`, `npx jest` y `npm run verify:store` sobre ese mismo commit.
- [ ] Revisar `eas.json`: `preview` continúa como distribución interna y `production` conserva `autoIncrement: true`.
- [ ] En el entorno EAS `production`, confirmar que no existen `APP_VARIANT`, `EXPO_PUBLIC_INCLUDE_REPDB`, `EXPO_PUBLIC_PLANS_PREVIEW` ni `COME_FELIZ_CHAT` con valores que habiliten contenido de prueba.
- [ ] Confirmar que las variables públicas necesarias están configuradas en EAS sin copiar sus valores al informe: RevenueCat, AdMob y, si corresponde, los clientes OAuth.
- [ ] Confirmar Bundle ID `com.marcosfeliz.comefeliz`, nombre `Come Feliz`, versión visible y número de build esperado.
- [ ] Confirmar que el perfil de aprovisionamiento incluye el iPhone para una build `preview`; para `production`, confirmar certificado y perfil de distribución válidos.
- [ ] Crear un caso de prueba nuevo, sin diario previo, y una hoja de resultados con columnas `paso / esperado / observado / evidencia / PASS-FAIL-NO VERIFICADO`.

## 2. Build interna `preview` en iPhone

Comando de referencia, solo cuando Marcos autorice una compilación en EAS:

```text
npx eas-cli@latest device:create
npx eas-cli@latest build --profile preview --platform ios
```

- [ ] Instalar desde el enlace de EAS en el dispositivo registrado; anotar el ID de la build, sin publicar ni enviar a App Store Connect.
- [ ] Abrir con red y sin red. No debe cerrarse, quedar en blanco ni exigir una cuenta.
- [ ] Antes de desinstalar, confirmar que es un dispositivo dedicado, que solo contiene datos desechables y que el Bundle ID pertenece exclusivamente a la instalación de prueba. Si `preview` comparte Bundle ID con una instalación personal, o no se puede demostrar cuál instalación se borraría, **no desinstalar ni restablecer**: marcar el caso `BLOQUEADO` y usar otro dispositivo de prueba.
- [ ] Solo después de esa confirmación, desinstalar y reinstalar antes del pase de primer arranque para eliminar los datos locales desechables del ensayo anterior.
- [ ] Confirmar que el contenido de prueba de `preview` está claramente identificado y que no se confunde este pase con el paquete de tienda.

## 3. Primer arranque y accesibilidad

Probar cada combinación en una instalación limpia cuando el estado inicial sea relevante.

- [ ] Movimiento del sistema normal: el logo puede ejecutar una sola entrada y termina en el master aprobado.
- [ ] **Reducir movimiento activado antes de abrir:** no aparece ningún primer cuadro animado; el logo estático se muestra desde el primer cuadro conocido.
- [ ] Alternar Reducir movimiento en Ajustes de iOS, cerrar la app por completo y abrir de nuevo; registrar video a cámara lenta si hay destello o salto.
- [ ] Tema claro, oscuro y automático: no hay texto invisible, destellos claros ni activos incorrectos al arrancar.
- [ ] Español e inglés: no aparecen claves, texto mezclado ni caracteres dañados.
- [ ] Tamaño de texto normal y el mayor tamaño accesible soportado: se puede desplazarse hasta todo el contenido; botones y navegación no se solapan.
- [ ] VoiceOver: orden de foco comprensible, botones con nombre y rol, imágenes decorativas omitidas y controles utilizables sin gestos imposibles.
- [ ] Orientación permanece vertical y en iPad, si se prueba, abre en compatibilidad de iPhone sin romper la interfaz.

## 4. Permisos y privacidad en dispositivo

Restablecer permisos entre casos desde Ajustes de iOS o reinstalando.

- [ ] Cámara: no se pide al arrancar; se solicita únicamente al entrar en escáner o tomar una foto. Rechazar deja una salida clara y un camino a Ajustes.
- [ ] Fotos: seleccionar una foto y guardar una tarjeta usan los permisos y textos correctos; rechazar no bloquea otras funciones.
- [ ] Rastreo: elegir «No permitir» mantiene la app utilizable. Revisar que anuncios y pantalla de privacidad no afirmen que el permiso es obligatorio.
- [ ] Notificaciones: se piden desde una acción explicada; rechazar no genera bucles. Un recordatorio autorizado llega con nombre e icono correctos.
- [ ] Micrófono: con chat apagado no debe solicitarse ni figurar como función disponible. Si una build futura habilita chat, probarlo en un expediente separado.
- [ ] Ubicación, contactos, Salud y Face ID: no se solicitan.
- [ ] Compartir exporta solo lo que la persona eligió; cifras sensibles permanecen ocultas cuando esa opción está desactivada.
- [ ] Confirmar que diario, peso, medidas, agua y fotos de progreso funcionan localmente sin crear una cuenta.

## 5. Flujos funcionales con datos ficticios

- [ ] Completar onboarding con un perfil ficticio adulto y volver a cada pestaña: Hoy, Progreso, Registrar, Coach y Ajustes.
- [ ] Registrar comida manual, agua, peso, medidas y ejercicio; cerrar por completo y confirmar persistencia.
- [ ] Buscar comida, crear alimento/receta, favoritos, recientes y copiar comida; verificar estados vacío, carga, error y sin red.
- [ ] Probar escáner y foto con un objeto de prueba sin información personal. Rechazar primero el consentimiento de IA: no debe enviarse nada.
- [ ] Probar progreso, revisión semanal, fotos ficticias, exportación y restauración usando un respaldo creado para QA.
- [ ] Probar Entrenar, zona, ejercicio, rutina y video incluidos en el perfil de prueba. Registrar cualquier activo ausente o deformado sin sustituirlo.
- [ ] Confirmar que Marcos se describe como «Coach de fitness y de transformación»; no aparece como médico o nutricionista y no hay resultados garantizados.
- [ ] Con modo avión, las funciones locales siguen disponibles y las funciones de red muestran error recuperable, sin pérdida de datos.

## 6. Compras y cuentas sandbox

- [ ] Usar un usuario sandbox de Apple sin relación con Marcos.
- [ ] Ver oferta, cancelar compra, completar una compra de prueba y restaurarla tras reinstalar en otro dispositivo de prueba.
- [ ] Verificar B�sico, Plus, Coach y paquete de fotos según la ficha vigente; no probar productos de retos/planes que aún no estén habilitados para compra.
- [ ] Solicitar un reembolso sandbox y comprobar que RevenueCat/servidor actualizan el derecho sin borrar el diario local.
- [ ] El canje de códigos se retiró (decisión del 8 de diciembre de 2026, L3-49): comprobar que no aparece «Tengo un código» en Coach ni en Versión completa, y que una cuenta de prueba que ya tenía meses de Coach o créditos canjeados los conserva.
- [ ] Vincular y desvincular una cuenta Apple de prueba; eliminarla y comprobar la ruta de recuperación/error. El diario no debe migrarse como parte de la cuenta.
- [ ] Capturar recibos y errores con identificadores sensibles ocultos.

## 7. Build firmada `production` y TestFlight

No ejecutar ni enviar sin autorización explícita. Comandos de referencia:

```text
npx eas-cli@latest build --profile production --platform ios
npx eas-cli@latest submit --platform ios --latest
```

- [ ] Antes de compilar, guardar el resultado verde de `npm run verify:store` para el commit exacto.
- [ ] Confirmar en el registro de EAS que se usó `production`, no `preview`, y que no se habilitaron variables de RepDB, preview o chat.
- [ ] Descargar o identificar el IPA firmado y registrar SHA-256, ID de build, versión, número de build y certificado, sin exponer credenciales.
- [ ] Inspeccionar el paquete firmado: no contiene videos/dibujos/datos de RepDB ni marcadores detectados por `verify:store`.
- [ ] Revisar los `Info.plist` y manifiestos efectivos: textos de permisos, `ITSAppUsesNonExemptEncryption`, privacidad, URL schemes y ausencia de permisos no usados.
- [ ] Generar el Privacy Report del archivo de Xcode o la evidencia equivalente y compararlo con `docs/PRIVACIDAD.md` y las respuestas de App Store Connect.
- [ ] Instalar mediante TestFlight y repetir las secciones 3 a 6. Una build `preview` no sustituye este pase.
- [ ] Confirmar enlaces de privacidad, términos, soporte y eliminación de cuenta desde una red externa.
- [ ] Confirmar que las capturas y notas para revisión describen exactamente esta build y que «contenido de ejemplo» está rotulado donde corresponda.

## 8. Cierre y criterio de salida

No marcar la build lista si existe cualquiera de estos bloqueos:

- cierre, pantalla en blanco o pérdida/corrupción de datos locales;
- primer cuadro animado con Reducir movimiento activo;
- RepDB o medios excluidos dentro del IPA de tienda;
- compra/restauración/eliminación de cuenta fallida;
- permiso inesperado, declaración de privacidad contradictoria o secreto en logs;
- texto recortado que impide completar una acción, navegación inaccesible o enlace legal roto;
- afirmación médica, de nutricionista o de resultado garantizado.

La entrega de QA debe incluir la matriz completa, evidencia del iPhone y del IPA firmado, lista de defectos reproducibles y una conclusión explícita: `PASS`, `FAIL` o `NO VERIFICADO`. Este documento no acredita por sí solo ninguna prueba en dispositivo ni autoriza publicación.
