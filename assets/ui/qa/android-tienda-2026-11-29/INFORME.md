# Encargo 8: versión equivalente a tienda en Android (29 nov)

Base: `f8bd07f3752d2b29fc76dfeb817aea3dd094c115`. Teléfono: Oukitel C1, Android 15, 576x1280, letra 1.1.

## Compilación
- `assembleRelease`, `NODE_ENV=production`, solo `arm64-v8a`, firma de depuración, ID `com.marcosfeliz.comefeliz.storetest` (cambio solo en `android/` local). Sin `EXPO_PUBLIC_PLANS_PREVIEW`.
- Resultado: BUILD SUCCESSFUL (20 min 48 s). El primer `adb install` falló sin texto de error y dejó adb colgado; al reiniciar adb, la instalación funcionó.

## Comprobaciones
| Punto | Resultado |
|---|---|
| Planes dice «Vista previa · Compra no disponible» | Pasa (también en Reto de 21 días y Plan personalizado) |
| Sin Biblioteca ni crédito RepDB en Planes, guía y Ajustes | Pasa (Ajustes recorrido entero) |
| Entrenar y Espalda con fotos | Pasa |
| Pantallas vacías o rotas | Ninguna en lo recorrido; sin caídas en logcat |

`comefeliz:///exercises` abierto a mano muestra «La biblioteca de ejercicios no está disponible en esta versión»; no se vio ningún botón que lleve ahí.

Alcance: recorrido por muestreo (Hoy, Planes y dos productos, guía sin reto, Ajustes, Entrenar, Espalda, un ejercicio, Peso, Progreso). No se tocaron todos los botones.

## Medidas
- APK: 131,039,474 bytes (125 MiB), solo arm64.
- Instalada (Ajustes → Apps, almacenamiento y caché): 215 MB.
- Arranque en frío (`am start -W`, TotalTime), con el perfil ya creado: 3326, 3144, 3149 ms. Primer arranque tras instalar: 3485 ms.

## Gráfica de peso
- La que no dice valores es la de la pantalla **Peso**: «Peso: un punto por cada registro, sin tendencia todavía» (`src/app/weight.tsx:260`, claves `trend.chartLabelPoints` / `trend.chartLabel`).
- La tarjeta de **Progreso** sí los dice: «Peso de los últimos 7 días: de 199 lb a 199 lb, cambio 0 lb».
- Probado con un solo registro.

## TalkBack
No se activó: es un ajuste del sistema del teléfono y falta el sí de Marcos.

## Limpieza
La versión `.storetest` se desinstala al terminar. La app de tienda no se tocó.
