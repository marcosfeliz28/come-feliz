# Encargo 26 · foto de bienvenida de Marcos

**Estado: PASS final en ZTE Blade A56.**

- Fecha: 1 de diciembre de 2026.
- Dispositivo final: ZTE Blade A56 (`Z2473`), Android 15, pantalla física 720 × 1600 px y densidad 320 dpi.
- Código probado: rama `claude/pc-android-qa-18`, servidor Metro aislado desde `27aa16c6ba01de8515dbee050be4bb41a01c8cba` (el cambio visual proviene de `018279878aa41d2c52bbaf1987c1ed010d3b3f92`).
- Aplicación: cliente de desarrollo aislado `com.marcosfeliz.comefeliz.dev`. La app real `com.marcosfeliz.comefeliz` no se abrió, reemplazó ni limpió.
- La pantalla se llevó al inicio antes de cada captura. En los cuatro estados se usa la foto rectangular completa; cabeza, manos, piernas y ambos zapatos quedan visibles con margen. No aparece el marco circular vacío anterior.

| Tema | Letra | Resultado | Evidencia |
| --- | --- | --- | --- |
| Claro | Normal | PASS. Cuerpo entero, sin recorte ni círculo vacío. | [Claro · Normal](zte/claro-normal.png) |
| Claro | Muy grande | PASS. Foto completa; el texto ocupa más líneas y el contenido inferior continúa por desplazamiento. | [Claro · Muy grande](zte/claro-muy-grande.png) |
| Oscuro | Normal | PASS. Cuerpo entero y ambos zapatos visibles, sin recorte ni círculo vacío. | [Oscuro · Normal](zte/oscuro-normal.png) |
| Oscuro | Muy grande | PASS. Recaptura estable; foto completa y sin la atenuación transitoria de la captura descartada. | [Oscuro · Muy grande](zte/oscuro-muy-grande.png) |

Los círculos junto a las opciones inferiores son controles de selección. El círculo azul con engranaje que aparece arriba en algunas capturas pertenece al cliente de desarrollo; ninguno ocupa ni sustituye la foto.

## Triple revisión sobre los bytes finales

- Autor técnico: PASS en las cuatro capturas de teléfono. Se comprobó el estado, se llevó la vista al inicio, se abrió cada PNG final y se verificó encuadre completo y ausencia del círculo vacío.
- Revisión editorial independiente: PASS en las cuatro. Confirmó cabeza, manos, piernas y ambos zapatos con margen, encuadre coherente con el máster y ausencia de recorte/círculo. La revisión inicial de Oscuro · Muy grande se marcó REVISAR por una transición; el PASS corresponde exclusivamente a la recaptura final.
- Revisión de producto independiente: PASS en las cuatro. Confirmó los dos temas y los tamaños Normal/Muy grande, la fotografía completa en el primer pliegue y que los círculos visibles son controles ajenos al bloque fotográfico.

SHA-256 de las capturas finales (todas 720 × 1600 px):

```text
2aa97f72c4e5181159adedaae2cba2e12419fccb3684df32a6a5346fa82715a3  zte/claro-normal.png
8c94fb263f13ffa0fa85f334b02bc9b61e7fa8ffaacbd20e1a938fbc72aa7cce  zte/claro-muy-grande.png
c81132f3a5ab51316496a47efcb6656e27c4e4c14619674a641b3c60144c364d  zte/oscuro-normal.png
c6375104fb6a028e74effb5c613b1fbbe6553096f52670da429f61c149cbb81a  zte/oscuro-muy-grande.png
```

## Aislamiento y cierre

- Para no crear un perfil ficticio, tema y tamaño se cargaron únicamente en la base local del paquete `.dev`; no se completó el onboarding ni se escribieron datos reales.
- El APK de desarrollo se copió desde el cliente `.dev` ya instalado en el OUKITEL (SHA-256 `f1dcd18f8c2fcf665f73594f66dbcfd3f02fd5e74596807f30bf237bec353f3d`) y se instaló con su identificador separado. Al terminar se desinstaló del ZTE.
- Se restauró el tiempo de pantalla del ZTE a `2147483647`, se retiraron los reenvíos ADB temporales y se cerraron los servidores Metro aislados.
- Comprobación final del ZTE: permanece instalada `com.marcosfeliz.comefeliz`; `com.marcosfeliz.comefeliz.dev` ya no está.
- Coste externo confirmado: cero.

Las tres capturas preliminares del OUKITEL se conservan en esta carpeta como historial, pero la aceptación final de este encargo se basa en las cuatro capturas bajo `zte/`.
