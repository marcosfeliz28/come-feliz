# Integración de prueba 4da9b73b (Hoy 07612608 + SW-1/SW-15 de77c6fe)

- Bundle: `integ-hoy-sw15-4da9b73b.bundle`, 1.680.876 bytes, SHA-256 `a62508151777af37ee470b37285acf9368dde5674bbf889ae2f7fc683e51ba74`.
- Cabeza: `refs/heads/integ-4da9b73b` = `4da9b73bfef5fecffbc85af6330d5634f831d4ff`.
- Árbol: `fb4505efca594d64806b0d95a8c98f9442ef7e09`.
- **Incremental.** Requiere el commit base `5f317d6323428a4e1f0e1881328868dbc579e16e`, que está en la rama `claude/expo-calorie-counter-app-8ltevm` (ya publicada).

```
git fetch origin claude/expo-calorie-counter-app-8ltevm
git bundle verify integ-hoy-sw15-4da9b73b.bundle
git fetch integ-hoy-sw15-4da9b73b.bundle integ-4da9b73b
git rev-parse FETCH_HEAD            # 4da9b73b…
git rev-parse 'FETCH_HEAD^{tree}'   # fb4505ef…
```

Solo para cotejar: sin fusionar a producción, sin publicar ni pagos. Conserva «5 + Más», «Registrar» y las imágenes.
