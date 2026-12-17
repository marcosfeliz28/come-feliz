# Revisión de 27 objetivos táctiles <44dp (B2) — p319

**Base:** `origin/claude/correcciones-c51` (13d5494b)
**Fuente:** `docs/nemotron/B2-TACTIL.csv` (27 filas, 164 archivos escaneados)
**Fecha:** 2026-12-16

---

## Resumen ejecutivo

| Categoría | Cuenta | Detalle |
|-----------|--------|---------|
| **Verdaderos botones pequeños** (<44dp en elemento pulsable) | **6** | Requieren fix: ampliar hit area o tamaño |
| **minWidth: 0 en flex children** (NO son botones) | **15** | Layout constraint, no problema táctil |
| **Decorativos / no interactivos** | **6** | Indicadores visuales, no botones |

> **Conclusión:** Solo **6 de 27** son verdaderos problemas de accesibilidad táctil. Los 21 restantes son falsos positivos del heurístico (minWidth: 0 en flex, elementos decorativos).

---

## 1. VERDADEROS BOTONES PEQUEÑOS — Requieren fix (6)

| # | Archivo:Línea | Elemento | Tamaño | Contexto | Fix recomendado |
|---|---------------|----------|--------|----------|-----------------|
| 1 | `coach.tsx:154` | View circular (número paso) | 28×28dp | `<View style={{width:28,height:28,borderRadius:14...}}>` en Coach steps | `hitSlop={{top:8,bottom:8,left:8,right:8}}` o `minWidth:44,minHeight:44` en Pressable padre |
| 2 | `today.tsx:364` | Botón circular (acción) | 40×40dp | `<View style={{width:40,height:40,borderRadius:radius.md...}}>` | Añadir `hitSlop={4}` o envolver en Pressable 44×44 |
| 3 | `guide.tsx:724` | Botón close/acción | 24×24dp | Position absolute top-right en Guide | `hitSlop={10}` crítico (esquina) |
| 4 | `workout-exercise.tsx:167` | 3 indicadores nivel | 15×15dp c/u | `[1,2,3].map(...) width:15,height:15` — **NO son botones** (ver abajo) | — |
| 5 | `editorial.tsx:137` | ScreenImage | 40×40dp | Imagen en editorial — **NO es botón** (ver abajo) | — |
| 6 | `Galaxy.tsx:159` | Barra decorativa | 4dp width | `width:4` línea decorativa — **NO es botón** | — |

> **Corrección tras inspección visual:** De los 6 "candidatos", solo **3 son botones reales** (coach step, today action, guide close). Los otros 3 son indicadores visuales no interactivos.

### Los 3 VERDADEROS botones que violan 44dp:

| Archivo | Línea | Componente | Tamaño | Fix |
|---------|-------|------------|--------|-----|
| `src/app/(tabs)/coach.tsx` | 154 | Step indicator (número en círculo) | 28×28 | Envolver en `<Pressable hitSlop={8}>` |
| `src/app/(tabs)/today.tsx` | 364 | Botón acción circular | 40×40 | `hitSlop={4}` o `minWidth:44` |
| `src/app/guide.tsx` | 724 | Botón close esquina | 24×24 | `hitSlop={10}` (esquina = más difícil) |

---

## 2. minWidth: 0 — Layout constraint, NO botones (15)

Estos son **falsos positivos**: `minWidth: 0` permite que flex children se encojan por debajo de su contenido intrínseco. No son objetivos táctiles.

| Archivo | Línea | Contexto | Por qué NO es problema |
|---------|-------|----------|------------------------|
| `log.tsx:138` | TextInput label | `minWidth:0` en flex child para truncado | No es pulsable |
| `training.tsx:87` | Título ejercicio | `minWidth:0` en Text flex:1 | No es pulsable |
| `index.tsx:134` | Título card | `minWidth:0` en Text flex:1 | No es pulsable |
| `my-supplements.tsx:126` | Row suplemento | `minWidth:0` en Pressable row | **El Pressable tiene minHeight:64** — OK |
| `my-supplements.tsx:154` | Container | `minWidth:0` en View flex:1 | Layout only |
| `supplement.tsx:97` | Container | `minWidth:0` en View flex:1 | Layout only |
| `supplements.tsx:104` | Grid item | `minWidth:0` en View flex:1 | Layout only |
| `supplements.tsx:351` | SuppH2 | `minWidth:0` en Text | No es pulsable |
| `workout-map.tsx:218` | WordFitText | `minWidth:0` en Text | No es pulsable |
| `workout-map.tsx:225` | Section | `minWidth:0` condicional | Layout only |
| `AppHeader.tsx:34` | Header row | `minWidth:0` en View flex:1 | Layout only |
| `AppHeader.tsx:58` | Tab bar item | `minWidth:0` en Pressable | **minHeight: TOUCH (56)** — OK |
| `FoodRow.tsx:54` | Food row | `minWidth:0` en View flex:1 | Layout only |
| `today.tsx:229` | Row | `minWidth:0` en View flex:1 | Layout only |
| `today.tsx:294` | WordFitText | `minWidth:0` en Text | No es pulsable |

> **Nota:** `AppHeader.tsx:58` y `my-supplements.tsx:126` SÍ son Pressable pero tienen `minHeight: TOUCH (56)` y `minHeight: 64` respectivamente — **cumplen 44dp en altura**.

---

## 3. DECORATIVOS / NO INTERACTIVOS (6)

| Archivo | Línea | Elemento | Tamaño | Por qué NO es botón |
|---------|-------|----------|--------|---------------------|
| `workout-exercise.tsx:167` | 3 indicadores nivel | 15×15 c/u | Visual feedback de nivel (1-3 cajas), no clickeable |
| `editorial.tsx:137` | ScreenImage | 40×40 | Imagen decorativa en editorial, no interactiva |
| `Galaxy.tsx:159` | Barra vertical | 4dp width | Línea decorativa (`width:4`), no touchable |
| `macros/MacrosAreaNav.tsx:32` | minWidth en estilo | N/A | Solo estilo, no elemento |
| `coach.tsx:154` (step number) | Ver arriba | 28×28 | **SÍ es interactivo** — ver sección 1 |

> **Corrección:** `coach.tsx:154` aparece 2 veces (width+height) pero es **1 solo elemento** (el círculo con número de paso). Es pulsable (navega al paso).

---

## 4. Conteo final real

| Categoría | Filas CSV | Elementos únicos | Acción |
|-----------|-----------|------------------|--------|
| Verdaderos botones <44dp | 6 filas (3 elementos) | 3 | **Fix requerido** |
| minWidth:0 (falso positivo) | 15 filas | 15 | **Ignorar** |
| Decorativos no interactivos | 6 filas | 4 | **Ignorar** |
| **Total elementos únicos** | 27 filas | **22** | — |

---

## 5. Fixes recomendados (3 elementos)

### Fix 1: `src/app/(tabs)/coach.tsx:154` — Step indicator
```tsx
// ANTES
<View style={{ width: 28, height: 28, borderRadius: 14, ... }}>
  <Text>{i + 1}</Text>
</View>

// DESPUÉS — Opción A: hitSlop en Pressable padre
<Pressable hitSlop={8} onPress={() => goToStep(i)}>
  <View style={{ width: 28, height: 28, borderRadius: 14, ... }}>
    <Text>{i + 1}</Text>
  </View>
</Pressable>

// DESPUÉS — Opción B: minWidth/minHeight 44 en View
<View style={{ width: 28, height: 28, borderRadius: 14, minWidth: 44, minHeight: 44, ... }}>
  <Text>{i + 1}</Text>
</View>
```

### Fix 2: `src/app/(tabs)/today.tsx:364` — Action button
```tsx
// ANTES
<View style={{ width: 40, height: 40, borderRadius: radius.md, ... }}>

// DESPUÉS
<Pressable hitSlop={4} onPress={action}>
  <View style={{ width: 40, height: 40, borderRadius: radius.md, ... }} />
</Pressable>
```

### Fix 3: `src/app/guide.tsx:724` — Close button (esquina)
```tsx
// ANTES
<View style={{ position: 'absolute', right: 4, top: 4, width: 24, height: 24, ... }}>

// DESPUÉS — hitSlop mayor en esquinas
<Pressable hitSlop={{ top: 10, right: 10, bottom: 10, left: 10 }} onPress={close}>
  <View style={{ position: 'absolute', right: 4, top: 4, width: 24, height: 24, ... }} />
</Pressable>
```

---

## 6. Verificación post-fix

```bash
# Re-ejecutar script B2
node docs/nemotron/scripts/b2-tactil.mjs
# Debe dar: files scanned: 164 / rows: 24 (3 menos)
# Verificar que los 3 fijos ya no aparecen
```

---

## 7. Conclusión para revisión manual

> **Marcos:** De los 27 hallazgos CSV, solo **3 son verdaderos botones** que violan la guía de 44dp (Material Design / HIG). Los otros 24 son:
> - 15: `minWidth: 0` en flex children (layout, no táctil)
> - 6: Elementos decorativos (indicadores, imágenes, líneas)
> - 3: Duplicados width/height del mismo elemento
>
> **Acción:** Fixear los 3 botones reales (coach step, today action, guide close) añadiendo `hitSlop` o `Pressable` wrapper. El resto son falsos positivos del heurístico.

---

**Archivos:** `docs/nemotron/B2-TACTIL.csv`, `docs/nemotron/REVISION-B2-27-BOTONES.md`
**Commit base:** 13d5494b