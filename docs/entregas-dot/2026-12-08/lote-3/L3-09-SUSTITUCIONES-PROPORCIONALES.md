# L3-09 · Regla de sustitución para las plantillas de 28 días (borrador)

Base: [catálogo fijado](https://github.com/marcosfeliz28/come-feliz/blob/96bd8d5e5087f29c9cda5774594c0ca8085df8ae/src/data/foods-latam.ts) y [gramajes identificados por Claude](https://github.com/marcosfeliz28/come-feliz/blob/claude/expo-calorie-counter-app-8ltevm/docs/revisiones-dot/2026-12-08-LOTE3-Y-PRIVACIDAD.md#L93). No sustituye aprobaciones ni modifica recetas o código. Tanto el reto como la guía de referencia son de 28 días; una porción de la guía no es una constante de la plantilla.

- **Fresas / Strawberries → Lechosa / Papaya:** redondear a gramos enteros, mitad hacia arriba, `nuevo = 0,70 × original`. Equivalencia aproximada de carbohidratos, no de fibra ni azúcar.
- **Pechuga de pavo asada / Roast turkey breast → Pechuga de pollo / Chicken breast:** el registro actual `b-pechuga-plancha` dice «a la plancha» pero enlaza [USDA 171477, asado](https://fdc.nal.usda.gov/food-details/171477/nutrients). Si se conserva ese registro, declararlo como aproximación de datos de pollo asado y usar `redondear(original × 30,1 / 31)`; no mostrar valores de otro alimento. Si Claude aprueba un registro específico de plancha/parrilla, [USDA 171534](https://fdc.nal.usda.gov/food-details/171534/nutrients), [USDA NDB 05747](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg05.pdf#page=19), usar `redondear(original × 30,1 / 30,54)` con el mismo registro nuevo en cálculo y diario, sin migrar historiales silenciosamente. Las dos reglas usan 30,1 del catálogo para el mismo pavo.
- **Almendras / Almonds → Maní tostado sin sal / Unsalted roasted peanuts:** mismos gramos, solo producto sin sal añadida y nunca si hay alergia al maní. No sugerir el alias de maní salado.
- **Salmón al horno / Baked salmon → Tilapia a la plancha con aguacate / Grilled tilapia with avocado:** `tilapia = redondear(0,875 × original)`, `aguacate = redondear(0,75 × original)`, por separado. Opción voluntaria, no sustitución automática ni equivalencia de macros u omega-3.

Diferencias por porción, cálculos con gramos enteros y tabla por 100 g (no mediciones):

| Opción | Gramos originales | Gramos alternativos | Δ kcal / proteína g / carbohidratos g / grasa g |
|---|---:|---:|---|
| Fresas → lechosa | 130 | 91 | -2.47 / -0.46 / -0.18 / -0.12 |
| Fresas → lechosa | 140 | 98 | -2.66 / -0.49 / -0.20 / -0.13 |
| Fresas → lechosa | 165 | 116 | -2.92 / -0.57 / -0.18 / -0.15 |
| Fresas → lechosa | 175 | 123 | -3.11 / -0.61 / -0.19 / -0.16 |
| Pavo → pollo (catálogo actual, asado como aproximación) | 130 | 126 | +16.80 / -0.07 / +0.00 / +1.81 |
| Pavo → pollo (catálogo actual, asado como aproximación) | 155 | 151 | +21.30 / +0.15 / +0.00 / +2.18 |
| Pavo → pollo (catálogo actual, asado como aproximación) | 160 | 155 | +20.55 / -0.11 / +0.00 / +2.22 |
| Pavo → pollo (catálogo actual, asado como aproximación) | 185 | 180 | +25.05 / +0.12 / +0.00 / +2.60 |
| Pavo → pollo a la plancha (registro USDA alternativo, no activo) | 130 | 128 | +2.18 / -0.04 / +0.00 / +1.33 |
| Pavo → pollo a la plancha (registro USDA alternativo, no activo) | 155 | 153 | +3.18 / +0.07 / +0.00 / +1.60 |
| Pavo → pollo a la plancha (registro USDA alternativo, no activo) | 160 | 158 | +3.38 / +0.09 / +0.00 / +1.65 |
| Pavo → pollo a la plancha (registro USDA alternativo, no activo) | 185 | 182 | +2.87 / -0.10 / +0.00 / +1.88 |
| Almendras → maní sin sal | 10 | 10 | +0.80 / +0.32 / -0.03 / -0.02 |
| Almendras → maní sin sal | 15 | 15 | +1.20 / +0.48 / -0.04 / -0.03 |
| Almendras → maní sin sal | 20 | 20 | +1.60 / +0.64 / -0.06 / -0.04 |
| Salmón → tilapia + aguacate | 120 | 105 + 90 | -4.80 / +2.87 / +7.02 / -3.06 |
| Salmón → tilapia + aguacate | 130 | 114 + 98 | -4.28 / +3.18 / +7.64 / -3.26 |
| Salmón → tilapia + aguacate | 145 | 127 + 109 | -5.34 / +3.50 / +8.50 / -3.67 |
| Salmón → tilapia + aguacate | 160 | 140 + 120 | -6.40 / +3.82 / +9.36 / -4.08 |
| Salmón → tilapia + aguacate | 175 | 153 + 131 | -7.46 / +4.14 / +10.22 / -4.49 |

**ES:** «Si no lo consigues, revisa la alternativa. La porción y los valores pueden cambiar». **EN:** “If you can’t find it, check the alternative. The serving and nutrition values may differ.”

**Antes de integrar:** no pude recuperar en GitHub los cuatro archivos exactos Secado/Aumento ES/EN de candidata-18; estas filas usan los gramos confirmados en el dictamen, no recalculan días completos. Para cada aplicación, comprobar la misma aparición y porción en ES/EN, recalcular la comida y los totales del día a partir de los registros que se guardarán; no sumar deltas a un objetivo redondeado sin una base trazable. Solicito los blobs exactos o un enlace al bundle con las plantillas, y el dictamen de Claude sobre la fuente de pollo. No integrar sin el visto bueno de Marcos. La [evidencia de domplines](L3-09-FUENTE-DOMPLINES.md) es separada.
