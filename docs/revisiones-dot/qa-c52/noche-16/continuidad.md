# Continuidad de los puntos 42 y 166

**PASA el cotejo estático de ambos.** El código comparado se conserva. El comportamiento en C55 continúa **PARCIAL** en ausencia de una ejecución completa de estos recorridos.

C53 `0008ee89ca0ae952dabafb8a7dd50378a455bbdb` es antecesora de C55 `c59b17ebdf95875097f91d941f9ff776e101525a`. Git enumera 15 archivos modificados, entre ellos el módulo nativo del visor y el componente compartido src/components/ui.tsx. Este último incorpora propiedades opcionales de foco y referencias a botones sin alterar los controladores onPress. No hay identidad global de APK.

## 42 · Explorar suplementos

src/app/supplement.tsx L423 llama a openSupplementList. src/lib/supplementNav.ts L33–42 descarta las fichas sobre la lista existente. Sin lista previa elimina las relacionadas adicionales y reemplaza la ficha por la lista. Se conserva la corrección para A, A2 y B.

## 166 · Cambio de llave

Los árboles Git completos de Central y servidor coinciden entre las dos revisiones, incluidas las pruebas. coach-app/src/broadcastSend.ts L116 excluye en revisión, L221 distingue el cambio en envío y L239 resume solo los cambios durante el envío. Persiste la salvedad de que el contador final no incluye los excluidos en revisión. Esta comparación no identifica la versión desplegada.

## Identificadores de objeto Git comunes

Comprobado con git rev-parse para cada revisión y ruta. Los dos directorios son árboles, el resto son blobs.

| Ruta | SHA-1 en ambas |
|---|---|
| `src/app/(tabs)/coach.tsx` | `472dbf4549cf07c395344172a40d4052e7095e6f` |
| `src/app/supplements.tsx` | `adfba7619585ce0d76bfc65b76d2bb84d62a54e3` |
| `src/app/supplement.tsx` | `437d29bf200819f21aed3295d82656f6b6480d26` |
| `src/lib/supplementNav.ts` | `e63b9091b3c1ede3f2bcdd9610994831fe49ee82` |
| `src/__tests__/screens/supplementExplore.test.tsx` | `b22beba9af54d2ef0d06f1f8aa059bc46ecbbbf9` |
| `coach-app` | `d4b1803279064bf68887d8c487b90b8f9c4ee413` |
| `server` | `5fd39d878cf6a8a021f256590e650d0f3c893057` |
| `src/lib/chatKeys.ts` | `1355516734b575570f673fc42d119d72a5f6e9da` |
| `src/lib/keyCheck.ts` | `93e8ca866c97698b9598c4ffefc7188878776abd` |
