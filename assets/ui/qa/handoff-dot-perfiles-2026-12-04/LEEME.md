# Come Feliz · Salvaguarda temporal de perfiles

- Cabeza `01f3c58fe4a9992fbcf6f3d37acbc2a9f7739f8c`, árbol `caaa7887d7c408710372e46077b764f8fdb3db2c`, padre `8c092831ffbd275cf1dc4af692f60ed25680ef66`.
- Bundle incremental desde `4da9b73bfef5fecffbc85af6330d5634f831d4ff`, incluye la candidata previa y la salvaguarda. Archivo decodificado: **34291 bytes**, SHA-256 **75d5e95db792b29fc6f319259d909abad34e577f5cd5af1b5891c3e17ec46830**.
- Bloquea temporalmente respaldo/exportación/restauración/deshacer global y CSV desde Ajustes; Diagnósticos trabaja sobre una base temporal. No toca copias existentes ni el Deshacer de comidas, barra, medios o cobros. No hay respaldo por perfil todavía.
- Verificado en PC: TypeScript, ESLint focal, 12/12 pruebas en 4 suites y `git diff --check`. No prueba física. Sin merge ni despliegue. El objetivo de esta entrega es revisión de Claude por separado de Chat/Planes.

Desde este directorio, en Linux/macOS, decodifica con Python 3 (también funciona en Windows):

```bash
python -c "import base64,pathlib; p=pathlib.Path('come-feliz-proteccion-perfiles-01f3c58f.bundle'); p.write_bytes(base64.b64decode(pathlib.Path(str(p)+'.b64').read_text()))"
sha256sum come-feliz-proteccion-perfiles-01f3c58f.bundle
git bundle verify come-feliz-proteccion-perfiles-01f3c58f.bundle
git fetch ./come-feliz-proteccion-perfiles-01f3c58f.bundle refs/heads/codex/device-policy-1204
git rev-parse FETCH_HEAD FETCH_HEAD^{tree}
```

Antes de `verify`, recupera el objeto base exacto con el bundle de Claude si no está en tu repositorio. No apliques el archivo encima de otra versión por similitud de nombres.
