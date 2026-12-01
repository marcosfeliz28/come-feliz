# Encargo 25: arreglos de Hoy G1 en Android (INCOMPLETO)

Teléfono, solo la app de prueba (`com.marcosfeliz.comefeliz.dev`), punta `27d2d97d`, sin recompilar. Aproximadamente 394 dp.
Probado: claro y oscuro con letra «Normal»; hoy, ayer y el 29 de noviembre. **«Muy grande» no se probó.**

## Por qué se paró

La sesión de la PC se reinició a las 9:31, justo al empezar «Muy grande». A las 10:00 la pantalla del teléfono cambió sola
(ficha de un alimento y, un minuto después, la pestaña Coach) sin ningún script corriendo: parece que alguien lo estaba usando.
Se dejó de manejar el teléfono, como pide el encargo.

**El teléfono quedó sin restaurar:** la app estaba en Claro y, por lo que se ve, en letra «Muy grande». Falta ponerlo en
Oscuro y «Normal» (Ajustes de la app). `stay_on_while_plugged_in` sí quedó en 0.

## Resultado por punto

| Punto | Resultado (letra «Normal») |
|---|---|
| La foto del plato cubre toda la cabecera | La foto sí. **El sombreado oscuro no:** se corta a unos dos tercios con un borde recto muy visible, en claro y oscuro. |
| «Come Feliz» y el selector crecen con la letra | **Sin comprobar** (falta «Muy grande»). |
| En días pasados no dice «de hoy» | La tarjeta de micronutrientes, bien. **Quedan otros textos con «hoy»** (abajo). |
| La fecha no se repite | Bien en la cabecera y el detalle. La tarjeta de micronutrientes la vuelve a poner en su título (es el arreglo nuevo). |

## Problemas

1. **Borde en el sombreado de la cabecera.** Es el mismo fallo que tenía la foto: `HeroShade` (`src/components/hoyG1.tsx`) sigue
   con `height="100%"`. Probable arreglo, sin probar: pasarle el alto medido (`box`) que ya usa la foto.
2. **Textos con «hoy» en ayer o el 29 de noviembre** (cadenas en `src/i18n/es.ts`):
   - «Plan de hoy» (visto en el 29, claro y oscuro).
   - «Aún no has registrado comida hoy.» (visto en ayer, claro).
   - «Tu comida de hoy» (visible en el 29 en oscuro; en claro dice «Comida», pero la etiqueta de accesibilidad sí dice «de hoy»).
   - «Entrenar hoy» (visto en ayer y el 29, oscuro).
   - Etiquetas de accesibilidad «Editar el agua de hoy» y «Movimiento de hoy».

## Notas

- En las capturas oscuras aparecen cosas que en las claras no (campana arriba, otra tarjeta de movimiento, el título «Tu comida
  de hoy»). No comprobé si es por el tema o porque algo cambió entre una pasada y otra.
- Fuera del encargo, visto al mirar el estado del teléfono: en la ficha de un alimento, con letra grande, «Información
  nutricional» y «Para 158 g» salen pegados y la cantidad se corta por la derecha.
- El botón gris redondo de arriba a la derecha es el de herramientas de la app de desarrollo.

## Hojas

`hoy-claro-normal.jpg`, `hoy-oscuro-normal.jpg`.

No creé ni borré registros. El servidor de Metro (8081) quedó apagado tras el reinicio y no lo volví a arrancar.
