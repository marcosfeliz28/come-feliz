# Come Feliz

App móvil para contar calorías y macros, con comida dominicana incluida, de **Marcos Feliz**.
Hecha con [Expo](https://expo.dev) (React Native) para **Android y iPhone**.

![Capturas de Come Feliz](docs/capturas.png)

## Qué hace

- **Registrar comida** de varias formas:
  - Búsqueda en una base propia de 187 alimentos (69 platos dominicanos: mangú, moro, habichuelas, sancocho, tostones…) y en los productos de supermercado de [Open Food Facts](https://openfoodfacts.org).
  - Escáner de código de barras.
  - **Foto con IA**: Claude estima las calorías y los macros de cada alimento del plato.
  - Alimentos y recetas propios, favoritos y recientes.
- **Mide** calorías, proteína, carbohidratos, grasa, agua y peso (con gráfica).
- **Meta diaria** calculada con tu perfil (fórmula Mifflin-St Jeor), editable a mano. Libras/pies o kilos/cm.
- Comidas del día (desayuno, almuerzo, cena, meriendas), recordatorios, progreso de 7/30/90 días.
- Español e inglés (según el teléfono o elegido en Ajustes). Modo claro y oscuro.
- Los datos se guardan **solo en el teléfono**, con respaldo y restauración (JSON) y exportación a CSV.

## Planes (pago único)

| Plan | Precio | Incluye |
|---|---|---|
| Gratis | — | Todo lo básico, últimos 7 días de historial, con anuncios |
| Básico | US$4.99 | Sin anuncios, historial completo, estadísticas de 30 y 90 días |
| Plus | US$9.99 | Básico + foto con IA (con límite diario) |
| Coach | US$19.99 | Plus + WhatsApp directo con Marcos y envío del resumen al coach |

Los **clientes de coaching online** reciben un código (`MF-XXXX-XXXX`) que da el plan Coach mientras
dure su programa. Los códigos se crean en el panel `/admin` del servidor.

## Estructura

```
src/app/          Pantallas (Expo Router). (tabs)/ = Hoy, Progreso, Coach, Ajustes
src/components/   Componentes visuales (tarjetas, gráficas, formularios)
src/lib/          Lógica: nutrición, búsqueda, Open Food Facts, compras, anuncios, respaldo…
src/db/           Base de datos local (SQLite) y consultas
src/data/         Base de alimentos dominicanos/latinos
src/i18n/         Textos en español e inglés
src/config.ts     Marca, WhatsApp, IDs de productos y claves (un solo lugar para cambiarlos)
server/           Servidor en Cloudflare Workers: IA de fotos, códigos de coach, panel admin, páginas legales
docs/             Contrato de la API y guías de publicación
```

## Guías

1. **[docs/PUBLICAR.md](docs/PUBLICAR.md)**: todo el camino hasta Google Play y App Store (cuentas, compras, anuncios, builds).
2. **[server/README.md](server/README.md)**: montar el servidor en Cloudflare y usar el panel de códigos.
3. **[docs/TIENDAS.md](docs/TIENDAS.md)**: textos para las fichas de las tiendas y respuestas de privacidad.
4. [docs/API.md](docs/API.md): contrato técnico entre la app y el servidor.

## Para desarrollar

Requisitos: Node.js 20+. Las compras, los anuncios y la cámara usan código nativo, así que la app
**no funciona en Expo Go**: hace falta una *development build* (ver [docs/PUBLICAR.md](docs/PUBLICAR.md), paso 7).

```bash
npm install
cp .env.example .env        # y rellena los valores
npx expo start --clear      # usa --clear después de cambiar .env
npm test                    # pruebas (Jest)
npm run typecheck           # TypeScript
npx eslint .                # lint
```

Servidor: ver [server/README.md](server/README.md) (`cd server && npm test`).
