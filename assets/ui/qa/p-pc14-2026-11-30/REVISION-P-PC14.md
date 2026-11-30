# P-PC14 · Cotejo focal de seis piezas en teléfono

Fecha: 2026-11-30  
Rama de evidencia: `claude/expo-calorie-counter-app-8ltevm`  
Dispositivo informado: Oukitel C1, Android 15, build de desarrollo, escala de letra 1.1  
Fuente: `assets/ui/qa/android-punta-2026-11-30/INFORME.md` (SHA `2b8f462331ed96c75273402a32de4e89fec3385a`) y diez capturas claro/oscuro.  
Estado: revisión; no es aprobación, integración ni prueba de release.

## Resultado

Los seis elementos quedan **REVISAR**. No se genera arte todavía.

| Pieza | Hallazgo | Corrección mínima propuesta |
| --- | --- | --- |
| Fósforo / racha | Silueta demasiado fina a tamaño real | Engrosar mango y cabeza aproximadamente 1.6–1.8×; 32–36 px útiles dentro de caja 48; madera real, cabeza terracota, sombra corta, sin halo |
| Tu mes | Se percibe como hoja/cartón en blanco | Calendario físico inequívoco: lomo o clip, 3–4 filas de retícula visibles, papel crema texturizado y bordes más oscuros |
| Semáforo | Cuerpo y luces demasiado delgados, especialmente en oscuro | Cuerpo de 32–36 px útiles, tres lentes rojo/ámbar/verde claramente separadas, base corta y estable, sin halo |
| Comidas guardadas | Fondo cuadrado fotográfico rompe el sistema | Recorte transparente del objeto completo, sin placa; sombra corta propia |
| Crear receta | Mismo fondo cuadrado y poca diferenciación | Recetario/libreta real con lápiz o marcador, recorte transparente; silueta distinta de Comidas guardadas |
| Diagnóstico | Continúa como icono lineal | Objeto 2.5D/fotorrealista sobrio de diagnóstico genérico + verificación; sin cruz médica, promesa clínica ni capacidades inventadas |

## Triple revisión

- Autor técnico: **REVISAR**, basado en informe nativo y existencia/hashes de capturas.
- Revisión editorial independiente: **REVISAR** los seis; cotejo de las capturas disponibles claro/oscuro.
- Revisión de producto independiente: **REVISAR** los seis; el entorno del revisor no permitió inspección píxel a píxel, por lo que no otorga PASS visual.
- Reverificación final: pendiente tras producir bytes nuevos.

## Límites

No se modificaron activos, no se generaron imágenes, no se gastaron créditos y no se tocó `src`. Antes de crear nuevas piezas, cotejar los recortes instalados y decidir si transparencia, masa visual y contraste corrigen el defecto sin regeneración.
