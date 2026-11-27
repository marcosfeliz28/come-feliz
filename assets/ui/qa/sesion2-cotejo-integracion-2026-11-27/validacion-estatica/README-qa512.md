# QA adicional: plantilla real de Suplementos · 512 IDs × ES/EN

**PASS: 1024/1024 casos, cero fallos o saltos.** Un driver adicional renderizó el componente real `src/app/supplement.tsx` para cada uno de los 512 IDs en español y en inglés. Se abrió el aviso local en los 1024 casos. Es contrato de contenido/render en Jest, **no 512 capturas**, aceptación visual, monografías clínicas ni prueba en dispositivo.

Fuente `9cc02a2ad0ab477c29135f91bab68a40567f523d` en `/workspace/come-feliz-qa-9cc02a2`. Se usaron exactamente los grupos de mocks Router/SafeArea/Icon del test nativo existente; **no se mockeó SupplementScreen**, su catálogo, traducciones, plantilla o aviso. El test original permanece intacto y no se amplió en `src`. El nuevo archivo se ejecutó solo en `__qa_tests__/` de la copia aislada. En esta carpeta se conserva como **`.tsx.txt`**, para no entrar como TypeScript de la app.

## Qué se comprobó

Nombre localizado, evidencia y nota literal, todas las cautelas, consulta médica visible, aviso completo al expandir y presencia/título de cantidad por `reference`/`studied`/`label`/`none`, o ausencia de bloque cuando falta `dose`. Los literales de cantidad se comparan normalizando únicamente NBSP y NARROW NBSP a espacio normal. Distribución por idioma: `{"studied": 66, "reference": 248, "none": 131, "label": 52, "absent": 15}`.

Se ejecutó una suite dirigida, 14.874 s de suite. No se repitieron las tres suites/56 pruebas, lint o tipos que root ya había comprobado. Los **571 archivos** previos de `src`, `server` y raíz conservan sus hashes; se agregaron 180 imágenes estáticas que faltaban para resolver los `require` de `supplementImages.ts`, extraídas exactamente de Git `9cc02a2`, sin descargar recursos o editar un original. No se renderizaron/validaron sus píxeles por esta prueba.

## Reproducción aislada

1. Usar una copia exacta de la fuente indicada, con sus archivos raíz, dependencias del package/lockfile registrado y assets requeridos; Node `v24.22.3`, Jest `29.7.0`, React `19.2.3` y react-test-renderer `19.2.3` en esta ejecución. No ejecutar sobre una rama de la app que se vaya a editar.
2. Copiar [el driver original](driver-supplement-512.es-en.qa.test.tsx.txt) sin cambiar sus bytes a `__qa_tests__/supplement-512.es-en.qa.test.tsx` en esa copia. Los imports son relativos a la raíz de la copia. Resolver cualquier asset ausente únicamente desde ese commit Git, según el [registro de preparación](preparacion-y-conservacion-qa512.json); no sustituirlo por mocks nuevos o fotos externas.
3. Desde la raíz aislada, ejecutar:

```sh
./node_modules/.bin/jest --runInBand --no-cache --silent --runTestsByPath __qa_tests__/supplement-512.es-en.qa.test.tsx --json --outputFile __qa_tests__/resultado-jest.json
```

El driver es claramente adicional al original `src/__tests__/screens/supplement.test.tsx`, que solo recorre los primeros 40 en su caso de plantilla. No instala dependencias ni modifica archivos originales. No crear un `.tsx` de este driver bajo `assets/ui/`.

[Resultado resumido](resultado-qa512.json) · [JSON Jest original](resultado-supplement-512-jest.json) · [Salida original](ejecucion-supplement-512-jest.log) · [Integridad y assets exactos](preparacion-y-conservacion-qa512.json). Los SHA están en [SHA256SUMS.txt](SHA256SUMS.txt).

**Límite:** nombre/cautelas/dosis fieles al catálogo no prueban eficacia ni idoneidad clínica. No se probaron UI física, geometría, colores, fotos, contraste, accesibilidad integral, animación, servidor, permisos o compras. No se aprobaron imágenes nuevas ni se sustituyó la revisión de los 29 pares de Suplementos del root.

**ChatGPT · Sesión 2.**
