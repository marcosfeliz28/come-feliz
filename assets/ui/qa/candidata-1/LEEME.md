# candidata-1 · Come Feliz (puntos 1–5)

**Solo para QA. No publicar, no instalar sobre la app normal de Marcos, no fusionar.**

- Bundle: `candidata-1-7d16554f.bundle`, 1993136 bytes, SHA-256 `57693ac3087974db474dc9c2b55533a99a28a03c6f0a3f4460efb8409b2118ed`.
- Cabeza `7d16554f291408407ac2258e6e987db2c02b1e8c`, árbol `ec00a3ea41221742925e27edc2c0557b2685a4f0`, rama `candidata-1`.
- Requisitos: 3 commits que ya están en `claude/expo-calorie-counter-app-8ltevm` (b9c7fa07, ab7eac10, 5f317d63).

## Cómo traerla
```
git fetch origin claude/expo-calorie-counter-app-8ltevm
git bundle verify assets/ui/qa/candidata-1/candidata-1-7d16554f.bundle
git fetch assets/ui/qa/candidata-1/candidata-1-7d16554f.bundle candidata-1:candidata-1
git worktree add ../cf-candidata-1 candidata-1
```

## Contenido
4da9b73b → 27f785e8 → 8c092831 → 01f3c58f → 44c43d4e → 0a229bb2 → visual cec48ffc → Entrenar ecbc5c3d → mapa rotulado 9ebc3b1d → SW-15 3eabb114 →
- `e22225d4` series anteriores en solo lectura + «Añadirlas a mi perfil» con confirmación y Deshacer;
- `9ba46211` y `7d16554f` aviso de ejercicio repetido, como clave de traducción;
- `c05265fd` y `bb104c94` Chat: reintento sin duplicados y protección al cambiar de perfil.

## Comprobado en la nube (Claude)
- `tsc` 0.
- ESLint 0 en los archivos cambiados.
- **Jest: 229/229 suites, 2023 pruebas aprobadas, 2 omitidas.**
- `verify:store` BLOQUEADO, como se espera (derechos de las fotos de suplementos).

## No probado
Nada en Android ni en el ZTE: eso es el Encargo 32. Barra «5 + Más» y Registrar sin cambios.
