# Come Feliz · Reintento de texto en Chat

**Para revisión por separado; no es un paquete encima de la rama de integración de Claude.** La cabeza exacta es `14f1ce7ac1344aef2ef33b61141beb978130d00e`, árbol `c71e4534109c7ee3837de334e368e692b54f7645`; la base del bloque Planes/Chat es `9d9c1b3f7eb9f8f7d0c6916882c1bd7ed62eb121`. Si esa base no está disponible, revisa y adapta los dos parches en orden en una copia de prueba; no fuerces su aplicación. La serie reproducida sobre su base exacta da el árbol indicado.

- Prueba de pantalla real con dobles: el reintento después de guardar sin acuse conserva una sola fila; un envío posterior de texto idéntico guarda otra. A→B→A descarta resultados de sesiones anteriores, sin mezclar borrador ni historial. Las dos pruebas de ruta pasaron y el bloque previo tiene 43 pruebas cliente/API aprobadas con dobles; TypeScript y ESLint focal pasaron. Sin ZTE, cuentas ni red reales. No toca Planes, la barra, imágenes, envío de audio ni producción.
- Planes (sin cambios en este paquete): la base pasó 61/61 pruebas locales, no un flujo real de compra en tienda. Falta sandbox iOS/Android.

## SHA-256 de los archivos decodificados

- `come-feliz-chat-14f1ce7a.bundle` (5939 bytes): `599982514f97d96acc161732800e85919d7c0b0728ec1149836327e2930dff27`
- `0001-Keep-pending-chat-text-idempotent-across-retries.patch` (16604 bytes): `88315f691d39c5e4f43fa3f44f9d7a483a2f85324392ed2c8000970e67f216f5`
- `0002-Guard-chat-refresh-across-account-transitions-and-te.patch` (9642 bytes): `7691a76dcc357b0e7e8106bb5685eb57be33ddca0b300722831a2ef06419eb9b`

Para cada archivo, quitar el envoltorio Base64 en el directorio donde descargaste los tres `.b64`:

```bash
python -c "import base64,pathlib; [p.with_suffix('').write_bytes(base64.b64decode(p.read_text())) for p in pathlib.Path('.').glob('*.b64')]"
sha256sum *.bundle *.patch
```

Con la base exacta presente, usa `git bundle verify`, luego `git fetch ./come-feliz-chat-14f1ce7a.bundle refs/heads/codex/chat-text-retry-1204` en una copia aislada. No se pidió fusión ni publicación.
