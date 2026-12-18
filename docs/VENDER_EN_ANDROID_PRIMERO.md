# Vender Come Feliz en Android primero (mientras se destraba Apple)

**Para:** Marcos. **Preparado:** 18 de diciembre de 2026 por Claude, leyendo el código de este repositorio. No se tocó
ninguna consola, no se compiló para la tienda ni se publicó nada, y aquí no hay ninguna clave: solo nombres.

Esta guía es el camino corto para Google Play. La lista completa, con iPhone incluido, sigue en
`docs/PAQUETE_TIENDA_1.0.md`. Cuando Apple se destrabe, se hacen las partes de iPhone de esa lista sin cambiar nada de lo
de aquí: la app ya escoge sola la clave de RevenueCat de cada sistema (`src/config.ts`, `REVENUECAT.apiKey`).

> **Regla de oro:** ninguna clave se pega en un chat, un correo ni un archivo del proyecto. Se pega directamente en
> Play Console, RevenueCat, EAS o Cloudflare.

## Ya comprobado en el código (18 de diciembre)

- `npm run verify:qa-config` pasa.
- `npm run verify:store` pasa: no entra RepDB, ni texto de vista previa, ni fotos de marca sin permiso, ni videos excluidos.
- Anuncios con clasificación máxima **G** (`src/lib/ads.ts`) y la lista `SKAdNetwork` de AdMob en `app.config.ts`.
- Nombres que tienen que coincidir en las consolas, tal cual:
  - Productos: `comefeliz_macros_avanzada` (US$19.99) y `comefeliz_fotos_30` (US$4.99).
  - Entitlement: `macros_avanzada`.
  - Clave de la app Android en EAS: `EXPO_PUBLIC_REVENUECAT_ANDROID_KEY` (empieza con `goog_`).
  - Webhook del servidor: `/v1/webhooks/revenuecat`.

## Pasos, en orden

**1. Unir la rama a main [MARCOS dice que sí, CLAUDE lo hace].** La versión de tienda sale de `main`. Hoy lo nuevo está en
ramas sin unir (`claude/rendimiento-5`, que ya contiene las fases 1 a 5 de ChatGPT).

**2. Primera versión de prueba [CLAUDE prepara, MARCOS o la PC la compila].** Sin una versión subida, Google no deja crear
productos.

```bash
eas build --platform android --profile production
```

Esto solo compila: no envía nada a Google. El archivo `.aab` que sale se sube **a mano** la primera vez en Play Console →
*Prueba interna* (Google no acepta la primera subida por la API).

**3. Productos en Play Console [MARCOS].** En *Monetizar → Productos → Productos únicos*, crea los 2 con el ID exacto de
arriba, ponles precio y **actívalos**. Un ID creado no se puede volver a usar nunca, así que no crees otros. Países: todos
menos Argentina. Los textos de cada producto están en `docs/PAQUETE_TIENDA.md`, sección 2.2.

**4. Cuenta de servicio [MARCOS].** Sigue la guía oficial de RevenueCat para Google Play («Creating Play Service
Credentials»): crea la cuenta de servicio, dale permisos en Play Console y descarga el archivo `.json`. Google puede tardar
hasta 36 horas en aceptarla; es normal que RevenueCat diga «credenciales inválidas» al principio.

**5. RevenueCat [MARCOS].**

1. Crea el proyecto «Come Feliz» y dentro una app **Play Store** con el paquete `com.marcosfeliz.comefeliz`.
2. Sube ahí el `.json` del paso 4.
3. Crea el entitlement `macros_avanzada` (también `rutina_avanzada`, que se usará más adelante).
4. Añade los 2 productos. Conecta `comefeliz_macros_avanzada` → `macros_avanzada`. Marca `comefeliz_fotos_30` como
   consumible. No hacen falta *Offerings*.
5. Copia la clave pública de la app Android (empieza con `goog_`).

**6. EAS [MARCOS].** En expo.dev → *Environment variables* → entorno `production`, pega
`EXPO_PUBLIC_REVENUECAT_ANDROID_KEY`. Mira de paso que en ese entorno **no** existan `EXPO_PUBLIC_PLANS_PREVIEW`,
`EXPO_PUBLIC_PREVIEW_CONTENT`, `COME_FELIZ_CHAT` ni `APP_VARIANT`.

**7. Servidor [MARCOS].** En el Worker de Cloudflare (`npx wrangler secret put NOMBRE` dentro de `server`, o el panel):

- `REVENUECAT_SECRET_KEY` (la secreta de RevenueCat, empieza con `sk_`).
- `REVENUECAT_WEBHOOK_SECRET` (una cadena que inventas tú).

Luego en RevenueCat → *Integrations → Webhooks*, pon la dirección
`https://come-feliz-server.marcosfeliz.workers.dev/v1/webhooks/revenuecat` con la cabecera de autorización `Bearer` + esa
misma cadena. «Send test event» debe responder 200.

**8. AdMob para Android [MARCOS].** Crea la app Android («aún no publicada») y un bloque Banner. En EAS `production` pega
`ADMOB_ANDROID_APP_ID` (lleva `~`) y `EXPO_PUBLIC_ADMOB_BANNER_ANDROID` (lleva `/`). Sin ellos la app sale sin anuncios.

**9. Segunda compilación y prueba de compra [MARCOS prueba, CLAUDE arregla].** Compila otra vez (paso 2), súbela a
*Prueba interna*, añade tu correo en *Configuración → Prueba de licencias* e instala desde la tienda. Prueba:

- Comprar Macros Avanzada: se abren las gráficas, se quitan los anuncios y suben 10 fotos.
- Comprar el paquete de 30 fotos: suben 30.
- «Restaurar compras» en un segundo teléfono.
- Reembolso de prueba: deja de contar en segundos.
- Banner real, no el de prueba.

**10. Prueba cerrada y producción [MARCOS].** Las cuentas personales nuevas necesitan una prueba cerrada con 12 personas
o más durante 14 días seguidos antes de pedir producción (mirar en Play Console que la regla siga igual). Mientras tanto
se aprueban textos, capturas y los formularios de contenido y privacidad (`docs/PAQUETE_TIENDA_1.0.md`, secciones 3 a 6).

Nada se publica sin que tú lo ordenes.
