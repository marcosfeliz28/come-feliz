# Actualización · Prueba de Inicio único

Reemplaza el bundle anterior para la próxima verificación. Cabeza `44c43d4e72f70e23031a73f609f316a9a9561557`, árbol `45919d54e351d14b3e1b0d49d8c7ca4f22510037`, padre `01f3c58fe4a9992fbcf6f3d37acbc2a9f7739f8c`, base requerida `4da9b73bfef5fecffbc85af6330d5634f831d4ff`. Incluye toda la protección temporal sin cambios de funcionalidad respecto de 01f3c58f.

En la pasada completa de 8c apareció una expectativa vieja que exigía el texto de un selector eliminado por decisión del dueño. El cambio nuevo toca solo dos archivos de pruebas. Comprueba en Ajustes real ambos modos, Inicio único y el comportamiento de una preferencia histórica restaurada en SQLite de prueba. 13 pruebas focales, TypeScript y ESLint aprobados. Sin publicación, sin prueba física.

Bundle decodificado: `come-feliz-proteccion-perfiles-44c43d4e.bundle`, 36431 bytes, SHA-256 `043b5e553424ad4a4380cf8126deba48a0680efd2bbdc99122e2886f24bb447f`.

```bash
python -c "import base64,pathlib; p=pathlib.Path('come-feliz-proteccion-perfiles-44c43d4e.bundle'); p.write_bytes(base64.b64decode(pathlib.Path(str(p)+'.b64').read_text()))"
sha256sum come-feliz-proteccion-perfiles-44c43d4e.bundle
git bundle verify come-feliz-proteccion-perfiles-44c43d4e.bundle
git fetch ./come-feliz-proteccion-perfiles-44c43d4e.bundle refs/heads/codex/device-policy-1204
```
