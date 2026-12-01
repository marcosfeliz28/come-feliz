# Encargo 26 · foto de bienvenida de Marcos

**Estado: evidencia preliminar de OUKITEL C1. Marcos pidió que la verificación final se haga en el ZTE Blade A56.**

- Fecha: 1 de diciembre de 2026. OUKITEL C1 físico, Android 15, 576 × 1280 px, densidad activa 234 dpi (aprox. 394 dp), escala de letra del sistema 1.1.
- Código de referencia: `018279878aa41d2c52bbaf1987c1ed010d3b3f92`. Se usó el cliente de desarrollo ya instalado `com.marcosfeliz.comefeliz.dev` y el Metro local de ese checkout. Se abrió temporalmente la bienvenida con `/guide`, que en el checkout de pruebas reexportaba el componente `onboarding` sin pasar por el guard de perfil existente. Ese ajuste local y el de `tsconfig.json` no forman parte de esta entrega.
- La escala se eligió en Ajustes de la app de prueba. La foto mostrada corresponde a P-FOTO-MARCOS. El máster y las cuatro exportaciones coinciden con `assets/ui/foto-marcos-bienvenida/SHA256SUMS.txt`. Este teléfono usa el recurso 704 × 568; la variante compacta no se verificó en el teléfono.

| Tema | Letra | Cuerpo entero, sin recorte ni marco circular vacío | Evidencia |
| --- | --- | --- | --- |
| Claro | Normal | PASS. Se ven cabeza, manos, piernas y ambos zapatos. | [Claro · Normal](claro-normal.png) |
| Claro | Muy grande | PASS. El texto ocupa más líneas, con el mismo encuadre completo. | [Claro · Muy grande](claro-muy-grande.png) |
| Oscuro | Muy grande | PASS. Cuerpo entero y ambos zapatos visibles. | [Oscuro · Muy grande](oscuro-muy-grande.png) |
| Oscuro | Normal | NO VERIFICADO. La captura obtenida no acreditó el tema oscuro. | Pendiente |

Los círculos vacíos junto a las opciones son sus indicadores de selección. La foto se muestra en un marco rectangular y no deja el círculo vacío de la bienvenida anterior.

## Revisión de la evidencia

- QA técnico: cotejo de 5/5 hashes de la fuente y revisión de las tres capturas reales.
- Revisión editorial independiente: PASS en las tres capturas para foto, encuadre e identidad visual respecto al máster y las dos variantes de 704 × 568.
- Revisión independiente de producto: PASS en las tres capturas para paridad de la foto, tamaños de letra y ausencia de recorte. Con letra Muy grande, las opciones siguen por debajo de la primera pantalla. Observación aparte: poco contraste en la barra de estado de Android en la captura oscura.

SHA-256 de las tres capturas revisadas:

```text
2adcbc2ac054a1cac3a5cfe29da129260cac61393595d2f0516fd347dee2d223  claro-muy-grande.png
b4bb5864b6e22599e7c795506642491e7db80250469a8a814a6f75acc4e1a099  claro-normal.png
dfbccbf462b89843a2bb969e2479a5f701ad85ea32c5f754043a1c63d4814fbe  oscuro-muy-grande.png
```

Se observaron desplazamientos que esta sesión no había enviado. Para evitar interferir con un posible uso simultáneo, se dejó de manejar el OUKITEL. La última vista válida observada fue Claro · Normal, distinta de Oscuro · Muy grande al empezar. Las preferencias iniciales del cliente de prueba del OUKITEL no se restauraron.

Al cambiar el dispositivo objetivo, la PC solo detectó el OUKITEL por ADB. No hay evidencia del ZTE todavía. Quedan pendientes las cuatro combinaciones en el ZTE Blade A56, con su cliente aislado de pruebas y capturas propias.

No se instaló, desinstaló, reemplazó ni limpió ninguna app. No se modificaron datos de la app de uso real ni se completó el onboarding. Coste externo: cero.
