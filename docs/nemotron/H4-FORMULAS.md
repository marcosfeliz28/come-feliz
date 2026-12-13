# H4: Referencia independiente de fórmulas

## Fórmulas de referencia (implementación propia)

### Mifflin-St Jeor (BMR)
- Hombres: 10 × peso(kg) + 6.25 × altura(cm) - 5 × edad + 5
- Mujeres: 10 × peso(kg) + 6.25 × altura(cm) - 5 × edad - 161

### Factores de actividad (TDEE = BMR × factor)
- Sedentario: 1.2
- Ligero: 1.375
- Moderado: 1.55
- Muy activo: 1.725
- Extra activo: 1.9

### Reparto de macros (por defecto)
- Proteína: 30%
- Carbohidratos: 40%
- Grasa: 30%

### Proteína por kg (g/kg)
- Sedentario: 0.8 g/kg
- Activo: 1.6 g/kg
- Atleta: 2.2 g/kg

## Fórmulas de la app (extraídas)

### PLAN_WEEKS
```typescript
[4, 8, 12, 16] as const
```

### PRODUCT_IDS
```typescript
['guide_cut', 'guide_bulk', 'plan_4', 'plan_8', 'plan_12', 'plan_16', 'gluteos_4', 'gluteos_8', 'gluteos_12', 'gluteos_16'] as const
```

### ELIGIBILITY_VERSION
```typescript
'ejemplo-2026-10-03'
```

## Casos de prueba generados
- 5000 casos aleatorios semillables (seed=12345)
- Parámetros: sexo (M/F), peso 40-140kg, altura 140-200cm, edad 18-80, 5 niveles de actividad

## Instrucciones para completar
1. Ejecutar las funciones de la app contra los 5000 casos
2. Llenar columnas `*_app` con resultados de la app
3. Calcular diferencias (app - ref)
4. Marcar discrepancias > 1 kcal o > 0.5g

Archivo generado: `docs/nemotron/H4-FORMULAS.csv` (5000 filas)
