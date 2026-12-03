# Manifiesto de fuente

- Repositorio: `marcosfeliz28/come-feliz`
- Rama resuelta: `origin/claude/expo-calorie-counter-app-8ltevm`
- Commit base: `4489c6a6d9a07b5003b9120690c7854a0d5e2acf`
- Árbol base: `e29de07d3e3dae787c2d063f13cdba59cb492e8d`
- Fecha de resolución: 2026-12-02 UTC

Preimages descargados por la conexión GitHub y verificados con `git hash-object` antes de editar:

| Archivo | Blob base |
| --- | --- |
| `src/app/_layout.tsx` | `db36ecb5c0c6373cf12d5beeddb0d94647539dea` |
| `src/app/(tabs)/_layout.tsx` | `096cd204ed6cc6b8d6da2e81bcd723591e24de09` |
| `src/app/(tabs)/index.tsx` | `efcca0a319815f29bb81cb60dc9519db642ba28b` |
| `src/app/onboarding.tsx` | `2504ab9c1b83d66ab00daa823cd738e15daae562` |
| `src/components/AppHeader.tsx` | `01e96833b5e3b00abf9595efdb60c6ddca0cb175` |

Referencias de implementación consultadas:

- Expo Router SDK 57: <https://docs.expo.dev/versions/v57.0.0/sdk/router/>
- Rutas protegidas: <https://docs.expo.dev/router/advanced/protected/>
- Stack y `dismissTo`: <https://docs.expo.dev/router/advanced/stack/>

En SDK 57, un guard fallido vuelve al anchor o primera ruta disponible; `redirectTo` en `Stack.Protected` aparece recién en SDK 58. Por eso el retorno contextual se implementa en el layout del área con `Redirect`, antes de montar su pantalla, y no con una API inexistente para esta base.
