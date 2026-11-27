# H8 V3 · triple control sobre exportación final

**Fecha:** 27 nov 2026. **Estado:** diez candidatos para revisión de Marcos; cero aprobaciones nuevas, cero integración, cero pruebas de teléfono. **Coste externo confirmado:** 0 créditos. La interfaz editable es `ajustes-editorial-v3.html/.css`; los PNG son referencias.

## Tres pases sobre los mismos bytes

- **A · autor técnico (`/root`) · PASS 50/50:** Chrome local a 2×, 50/50 SHA-256 cotejados con este manifiesto y dimensiones verificadas (780 × 1688 para 390; 640 × 1400 para 320). Revisé jerarquía, acentos, vector, cuatro familias de contenido, barras y controles; contrastes de tokens principales calculados: texto/fondo claro 10.99:1, texto/fondo oscuro 15.44:1, secundario/tarjeta claro 5.80:1 y secundario/tarjeta oscuro 8.83:1. Esto no mide cada píxel ni sustituye AA en app.
- **B · auditor editorial independiente (`/root/h8_editorial_audit`) · PASS 50/50:** abrió individualmente los 50 PNG finales; revisó composición, lectura, copy y scroll a 320/390 en claro y oscuro. Señaló y volvió a revisar después de corregir aro invasivo, icono incorrecto, edad ambigua, permisos apretados y frase de anuncios con ATT.
- **C · auditor de producto independiente (`/root/h8_product_audit`) · PASS 50/50 como propuesta:** abrió individualmente los 50 PNG finales, cotejó rutas y textos con la rama de Claude y comprobó que no hay desbordamiento lateral ni CTA tapado de modo permanente. Las 20 cadenas de Privacidad se copiaron de `src/i18n/es.ts`; **leave3 fue corregida deliberadamente en el diseño** según `docs/PRIVACIDAD.md` para diferenciar anuncios no personalizados sin ATT. Claude debe alinear `es.ts` y su equivalente EN antes de integrar.

Los cortes verticales de `middle` y `bottom` son posiciones de desplazamiento, no pérdidas de contenido. La muestra de Permisos no es una ruta; Diagnóstico representa estado inicial. Los botones de la maqueta no ejecutan acciones.

## Resultado por archivo

| ID | Archivo · SHA-256 | A | B | C | Alcance |
| --- | --- | --- | --- | --- | --- |
| H8-08 | [h8-v3-diagnostics-dark-320-bottom.png](renders-v3/h8-v3-diagnostics-dark-320-bottom.png) · `5663a494cb84b8beb54ef9694344bf078659d3a6a99f09b0028ea5da56413256` | PASS | PASS | PASS | archivo 2× |
| H8-08 | [h8-v3-diagnostics-dark-320-middle.png](renders-v3/h8-v3-diagnostics-dark-320-middle.png) · `87adbcd785ea70baae1a644bb09497aae47331f6e06ce0ed817ad5472fc7ff4a` | PASS | PASS | PASS | archivo 2× |
| H8-08 | [h8-v3-diagnostics-dark-320.png](renders-v3/h8-v3-diagnostics-dark-320.png) · `8a1858c263c63131971797ba6a2bc676ba5e809a357f34fd266dbf90aba10c6a` | PASS | PASS | PASS | archivo 2× |
| H8-08 | [h8-v3-diagnostics-dark-390-bottom.png](renders-v3/h8-v3-diagnostics-dark-390-bottom.png) · `e6a0d572c572de633230939461a835fc01da89c997109bfcc075ba5828950653` | PASS | PASS | PASS | archivo 2× |
| H8-08 | [h8-v3-diagnostics-dark-390.png](renders-v3/h8-v3-diagnostics-dark-390.png) · `7b23b74bae8fe7e7114db1110a6d3a99c82ccd6fe315597005733d43d349ebd6` | PASS | PASS | PASS | archivo 2× |
| H8-07 | [h8-v3-diagnostics-light-320-bottom.png](renders-v3/h8-v3-diagnostics-light-320-bottom.png) · `a99591d4cfdaa6d7201388d28f9792ab82c6f68ea79f9f6d36a4bdf62ff0df8e` | PASS | PASS | PASS | archivo 2× |
| H8-07 | [h8-v3-diagnostics-light-320-middle.png](renders-v3/h8-v3-diagnostics-light-320-middle.png) · `3c4b9ccfa4f7dc2dac5cd996c9b34b82e0b9b94897d929197632713581060bad` | PASS | PASS | PASS | archivo 2× |
| H8-07 | [h8-v3-diagnostics-light-320.png](renders-v3/h8-v3-diagnostics-light-320.png) · `7006711a1e557e1074dbda3ba4531188fee66082a3eb58e437fceffb2007fe43` | PASS | PASS | PASS | archivo 2× |
| H8-07 | [h8-v3-diagnostics-light-390-bottom.png](renders-v3/h8-v3-diagnostics-light-390-bottom.png) · `31eb0cbc13b42eea40a1673cb807104636019ae9cedc758065e481d27998a4c1` | PASS | PASS | PASS | archivo 2× |
| H8-07 | [h8-v3-diagnostics-light-390.png](renders-v3/h8-v3-diagnostics-light-390.png) · `c7fb0e44decc7aa20351666451e30f283298648ab385f633be53fe3a4337fc7b` | PASS | PASS | PASS | archivo 2× |
| H8-10 | [h8-v3-permissions-dark-320-bottom.png](renders-v3/h8-v3-permissions-dark-320-bottom.png) · `c63d1921dcc67cd915615745cd97888f5c39cf6aa44c68319f09629342f945a6` | PASS | PASS | PASS | archivo 2× |
| H8-10 | [h8-v3-permissions-dark-320-middle.png](renders-v3/h8-v3-permissions-dark-320-middle.png) · `77a51d54b9a8b60be11cf0bedc46a034d5248cd23722d6ef103f6bd66af23e7e` | PASS | PASS | PASS | archivo 2× |
| H8-10 | [h8-v3-permissions-dark-320.png](renders-v3/h8-v3-permissions-dark-320.png) · `96a912e597432c795498e93e6eae06afc72bae944441eb978993972d6dbf6fb5` | PASS | PASS | PASS | archivo 2× |
| H8-10 | [h8-v3-permissions-dark-390-bottom.png](renders-v3/h8-v3-permissions-dark-390-bottom.png) · `cc4c5178414f60f554dcacd66b5aa495b04ce08613d385c18a15303b74daa329` | PASS | PASS | PASS | archivo 2× |
| H8-10 | [h8-v3-permissions-dark-390.png](renders-v3/h8-v3-permissions-dark-390.png) · `b19f99f7a50b119e7316c3dbdb062382335ddf741d8716316db90e7746a43ddb` | PASS | PASS | PASS | archivo 2× |
| H8-09 | [h8-v3-permissions-light-320-bottom.png](renders-v3/h8-v3-permissions-light-320-bottom.png) · `44cbc7fc2d8f63fb1b98b529a92fe1d38ec874e5a162de8ed88e1a0402761449` | PASS | PASS | PASS | archivo 2× |
| H8-09 | [h8-v3-permissions-light-320-middle.png](renders-v3/h8-v3-permissions-light-320-middle.png) · `b377d5fbee7eb3bb2156e52cc6b4dee1c98f3649dcb7f81144f8576900fd39d4` | PASS | PASS | PASS | archivo 2× |
| H8-09 | [h8-v3-permissions-light-320.png](renders-v3/h8-v3-permissions-light-320.png) · `36afd56879aa76f01a39a9f1a83e4da5cea12df75e9f3d8722e87c9ff06393ce` | PASS | PASS | PASS | archivo 2× |
| H8-09 | [h8-v3-permissions-light-390-bottom.png](renders-v3/h8-v3-permissions-light-390-bottom.png) · `7c7adc5fe91ab3b0a57c9012622745a1830505f7ca3192842a2d3b132f34367e` | PASS | PASS | PASS | archivo 2× |
| H8-09 | [h8-v3-permissions-light-390.png](renders-v3/h8-v3-permissions-light-390.png) · `b708d94dbd3d14e4b1c5ee2d1463b426a488bbd144ebcd044f8b6dc529143614` | PASS | PASS | PASS | archivo 2× |
| H8-06 | [h8-v3-privacy-dark-320-bottom.png](renders-v3/h8-v3-privacy-dark-320-bottom.png) · `2d9f2663104880590accaefdf3b2e38380599b7c1e1ad05a6f48597a15c49817` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-06 | [h8-v3-privacy-dark-320-middle.png](renders-v3/h8-v3-privacy-dark-320-middle.png) · `7d5f283f8e64eee464e8709dae5f89137a300c9d178e0c1546278fcc0c7e158f` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-06 | [h8-v3-privacy-dark-320.png](renders-v3/h8-v3-privacy-dark-320.png) · `b9d11959d9ac00532405d8a7bca44db4d2b7f8f8a9f1a4df03539883ed3fab86` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-06 | [h8-v3-privacy-dark-390-bottom.png](renders-v3/h8-v3-privacy-dark-390-bottom.png) · `adf89c462cbfee6c40a68fd7a085e463ab5474cd0e2ed3ad5e44384785b08a00` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-06 | [h8-v3-privacy-dark-390.png](renders-v3/h8-v3-privacy-dark-390.png) · `5cf52f507cc70acf4000f3005b7efbf4d434171e1021251d62f39bfb6ac83291` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-05 | [h8-v3-privacy-light-320-bottom.png](renders-v3/h8-v3-privacy-light-320-bottom.png) · `a1afd654596279e678de3c3638d0d6179c08a625b05cbea59dd6fd1aa97b8e17` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-05 | [h8-v3-privacy-light-320-middle.png](renders-v3/h8-v3-privacy-light-320-middle.png) · `a44eb22b75ee9a8430207ab5d43934061e6235b5d651547e3abbf23121c29217` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-05 | [h8-v3-privacy-light-320.png](renders-v3/h8-v3-privacy-light-320.png) · `30f2589e504eab8bc210ba00dcdf8e86a24985e621dd7710d446de1223cd39bb` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-05 | [h8-v3-privacy-light-390-bottom.png](renders-v3/h8-v3-privacy-light-390-bottom.png) · `0a909749660198fdb6ae7e9bd056fc8e42ad4afb20f05c6540edf71ae52dcff7` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-05 | [h8-v3-privacy-light-390.png](renders-v3/h8-v3-privacy-light-390.png) · `8888beaa330ad869308982ffcd251b99b9371cfd7d8ab1c45361488b2fd051dd` | PASS | PASS | PASS | archivo 2×; copy propuesto |
| H8-04 | [h8-v3-profile-dark-320-bottom.png](renders-v3/h8-v3-profile-dark-320-bottom.png) · `a112788d47058ede4aa23f3e34bec726584c489fe2508d1947d5ce317ea97d50` | PASS | PASS | PASS | archivo 2× |
| H8-04 | [h8-v3-profile-dark-320-middle.png](renders-v3/h8-v3-profile-dark-320-middle.png) · `a212bbf45e3fb15a4340c0056336d20dbb0a7a4eb4f3750f73aeb9016880a464` | PASS | PASS | PASS | archivo 2× |
| H8-04 | [h8-v3-profile-dark-320.png](renders-v3/h8-v3-profile-dark-320.png) · `d152e57086637681ef3ff15207ba6a8806457402e0bbb79972e8a3112a88c2d2` | PASS | PASS | PASS | archivo 2× |
| H8-04 | [h8-v3-profile-dark-390-bottom.png](renders-v3/h8-v3-profile-dark-390-bottom.png) · `e84ae5ca3dd0aba0c1b4f8a87e46931ad927c48891b1308198889f7951c00f61` | PASS | PASS | PASS | archivo 2× |
| H8-04 | [h8-v3-profile-dark-390.png](renders-v3/h8-v3-profile-dark-390.png) · `7c93288bf00a5c968a64e1acca4b312660ab77d323c65a6fdd0326eea8c5d2fc` | PASS | PASS | PASS | archivo 2× |
| H8-03 | [h8-v3-profile-light-320-bottom.png](renders-v3/h8-v3-profile-light-320-bottom.png) · `cbea29a117db612424342844324b1f237d24595a32aaa5d2dc16b87f4cdded04` | PASS | PASS | PASS | archivo 2× |
| H8-03 | [h8-v3-profile-light-320-middle.png](renders-v3/h8-v3-profile-light-320-middle.png) · `7f9bc84965492b6e83fd7cc89d254ddfa78740d76fc56b7688d71fa73ba361ce` | PASS | PASS | PASS | archivo 2× |
| H8-03 | [h8-v3-profile-light-320.png](renders-v3/h8-v3-profile-light-320.png) · `e046b1ea445dc624541cc49c7ee489a20a267f22b8c294c4af8c6bc71c6ef27a` | PASS | PASS | PASS | archivo 2× |
| H8-03 | [h8-v3-profile-light-390-bottom.png](renders-v3/h8-v3-profile-light-390-bottom.png) · `46c2e0cc660d70649707c53dfbf2f26f92e273d92dde654f558c9a344e5a2c41` | PASS | PASS | PASS | archivo 2× |
| H8-03 | [h8-v3-profile-light-390.png](renders-v3/h8-v3-profile-light-390.png) · `1e5a68fb0add9b08b1bee2571e38111b77e123f2d6c80aa6a9bfc9e8ea960ddf` | PASS | PASS | PASS | archivo 2× |
| H8-02 | [h8-v3-settings-dark-320-bottom.png](renders-v3/h8-v3-settings-dark-320-bottom.png) · `8224976d0760566096a3f5b4fc18c4a50be1230d318d040a69ac6cb6c04c725e` | PASS | PASS | PASS | archivo 2× |
| H8-02 | [h8-v3-settings-dark-320-middle.png](renders-v3/h8-v3-settings-dark-320-middle.png) · `16cf552bb80b2599e7c735b8d34be9fd21c49880a8257f50f083c57a3a3220a9` | PASS | PASS | PASS | archivo 2× |
| H8-02 | [h8-v3-settings-dark-320.png](renders-v3/h8-v3-settings-dark-320.png) · `9149d0ed24324b6fdcb0c52780a83291f0d7056eb3550b1d3f3bdea5b7de8ef0` | PASS | PASS | PASS | archivo 2× |
| H8-02 | [h8-v3-settings-dark-390-bottom.png](renders-v3/h8-v3-settings-dark-390-bottom.png) · `294c1573d59f68c10728560e5aa79717d43a2da9a69b01fec85e442b3bc25edb` | PASS | PASS | PASS | archivo 2× |
| H8-02 | [h8-v3-settings-dark-390.png](renders-v3/h8-v3-settings-dark-390.png) · `9da849b1aaa68e4d1ac6643efd3c304a182f19d94418c6a095302f596ddec9ad` | PASS | PASS | PASS | archivo 2× |
| H8-01 | [h8-v3-settings-light-320-bottom.png](renders-v3/h8-v3-settings-light-320-bottom.png) · `fdd9bc36d187ff856da77f0275cf607ceaef95ccb76dc5ad4b4f2a5c020286a3` | PASS | PASS | PASS | archivo 2× |
| H8-01 | [h8-v3-settings-light-320-middle.png](renders-v3/h8-v3-settings-light-320-middle.png) · `d3b466d3c332418411310b41d1699bdbc7116131bdbe00179cc4909430ab6f06` | PASS | PASS | PASS | archivo 2× |
| H8-01 | [h8-v3-settings-light-320.png](renders-v3/h8-v3-settings-light-320.png) · `b2b4bdba51fe26309e14b7e58de2fa02a69dd537e539cc6950809fba448f404b` | PASS | PASS | PASS | archivo 2× |
| H8-01 | [h8-v3-settings-light-390-bottom.png](renders-v3/h8-v3-settings-light-390-bottom.png) · `945d705d6d0bdc5a2245a8a9be3334c1c3b224cd4b0f747daa05fb89483c645b` | PASS | PASS | PASS | archivo 2× |
| H8-01 | [h8-v3-settings-light-390.png](renders-v3/h8-v3-settings-light-390.png) · `03087a02bd08a805bc54d1819ab646a26da5ef2a8a7711dc1bbb0a5ada7381b8` | PASS | PASS | PASS | archivo 2× |

## Límites y entrega

- No se probó Expo, interacción, teclado, lector de pantalla, texto ampliado, instalación, sistema de permisos, cifrado, respaldos, anuncios reales ni teléfono. Los estados `Permitido/Denegado/No solicitado` son ejemplos, no lectura del sistema.
- No hay fotografía nueva en H8 ni generación pagada. Source Serif 4 e IBM Plex Sans proceden de las fuentes ya instaladas con licencia OFL documentada en el repositorio.
- No instalar H8-05/06 con el `leave3` vigente de `es.ts`; primero resolver la discrepancia de anuncios en ES/EN y comprobar las declaraciones de privacidad con Claude. Ningún PASS visual equivale al visto bueno de Marcos.
