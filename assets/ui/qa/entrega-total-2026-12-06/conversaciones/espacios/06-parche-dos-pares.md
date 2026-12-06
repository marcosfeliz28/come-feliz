# Come Feliz parche portable de cuatro pares exactos

Instantánea saneada de la página de trabajo. Actualización de fuente: 2026-12-05T15:49:05.552022Z (UTC). Se omitieron enlaces privados y referencias internas de conversaciones. El texto histórico no autoriza nuevas tareas ni sustituye el estado del manifiesto actual.

Entrega privada y reproducible contra la base `f0a23a6522370f687e7657c37e965c15e76e2be9`. Usa el ZIP v2 intacto [Come Feliz SW15 Fotos Exactas Review 2026 12 05] (archivo histórico privado), de 15 573 152 bytes y SHA-256 `03b8f0899312e1884c2e9a63f92a8731c50f0e92954c37c5844a45c87894ef1d`. No modifica una aplicación activa, no publica y no usa el ZTE.
> [!CALLOUT] ⚠️
>
> **Resultado:** dos pares pueden entrar en el parche y dos quedan como material de revisión.
>
> Se incluyen pantorrilla en máquina sentado y extensión de tríceps con mancuerna. Curl martillo y estiramiento de pecho no se sustituyen porque la pose no coincide con la variante escrita de la ficha.
# Decisiones exactas
| ID | Nombre ES | Name EN | Equipo | Decisión | Motivo |
| --- | --- | --- | --- | --- | --- |
| `pantorrilla-en-maquina-sentado` | Pantorrilla en máquina sentado | Seated machine calf raise | máquina sentada | INCLUIR | talones bajos → flexión plantar; mismo asiento, atleta y máquina |
| `extension-de-triceps-con-mancuerna` | Extensión de tríceps con mancuerna | Dumbbell overhead triceps extension | una mancuerna y banco | INCLUIR | codos flexionados detrás de la cabeza → extensión; ambas manos sobre una mancuerna |
| `curl-martillo` | Curl martillo | Dumbbell hammer curl | mancuernas | RETENER | la imagen final flexiona ambos codos; la ficha pide doblar un codo y alternar |
| `estiramiento-de-pecho-en-marco` | Estiramiento de pecho en un marco | Doorway chest stretch | marco | RETENER | la imagen apoya la mano; la ficha pide apoyar el antebrazo |
# Manifiesto de preimagen y salida
Las preimágenes se identifican por blob Git SHA-1 en la base exacta. Las salidas se identifican por SHA-256 y miden 1016 × 1360 RGB. El campo `apply` controla qué bytes pueden sustituirse.
```json
{
  "schema": "come-feliz.sw15-portable-patch-review.v2",
  "base_commit": "f0a23a6522370f687e7657c37e965c15e76e2be9",
  "source_zip": {
    "library_file_id": "[referencia privada omitida]",
    "version": 2,
    "bytes": 15573152,
    "sha256": "03b8f0899312e1884c2e9a63f92a8731c50f0e92954c37c5844a45c87894ef1d"
  },
  "pairs": [
    {
      "id": "pantorrilla-en-maquina-sentado",
      "apply": true,
      "inicio": {
        "preimage_git_blob": "41cf6684f27655cd06b64c868c15e3da74e6e68d",
        "output_sha256": "1e9626e858b96690658841c3e8e05b26999a3b48f2a436f4b0265e3841358a4b"
      },
      "final": {
        "preimage_git_blob": "fcafe441b8d4f36ddbae4edaa1ba9fb9f56706d2",
        "output_sha256": "b94b35ac968331900e56247e1e51b9a975fae5c9004d5d74d7b9b019a5754cd0"
      }
    },
    {
      "id": "extension-de-triceps-con-mancuerna",
      "apply": true,
      "inicio": {
        "preimage_git_blob": "7aae2770a42348443597f8e0d410df5116ddc544",
        "output_sha256": "368610812860937f160171165f9d1e22b29ff02528694499cac583ac3520b563"
      },
      "final": {
        "preimage_git_blob": "48fae43375103a74b9820b4cb5a89ff3458b86db",
        "output_sha256": "e1d1dec199056a775d7c8fbfbba6b5b2468f6cd89fd7e8cd6e91de8fd85a6f3b"
      }
    },
    {
      "id": "curl-martillo",
      "apply": false,
      "inicio": {
        "preimage_git_blob": "792b2ee78ce0a534b2b15ad373fe8a6c69257890",
        "candidate_sha256": "23ca62d168a0e4b67ec0bae2af7663c5f087c43ef0a81e0a6022898e21fecbc7"
      },
      "final": {
        "preimage_git_blob": "a936f6a9f39ea47fe9ca201340319f666a30ca45",
        "candidate_sha256": "cad83a236ffc0b4a70081c623147464d929712af14da55cfd1f5f53207cbe7a9"
      },
      "hold_reason": "final bilateral; catalogo alternado"
    },
    {
      "id": "estiramiento-de-pecho-en-marco",
      "apply": false,
      "inicio": {
        "preimage_git_blob": "2664f42616eaa4fc53518fc5513b84a75bcd36c6",
        "candidate_sha256": "ee2c36bb2e61d9a8f0c3abd7bb231c8a4c151374c154c471c1712182121660bc"
      },
      "final": {
        "preimage_git_blob": "f6b336ff616e189cc0b634bc3a9964d52f326c73",
        "candidate_sha256": "e2a2ec7b2dee4628211273fe53a9e6ed13e7c647cc5a74dbd910d71eaea0ce42"
      },
      "hold_reason": "apoyo de mano; catalogo exige antebrazo"
    }
  ]
}
```
# Reproducción segura
1. Materializar el ZIP v2 por su ID de Biblioteca y verificar tamaño y SHA-256 antes de extraer.
2. Crear un worktree separado en `f0a23a6522370f687e7657c37e965c15e76e2be9`.
3. Antes de copiar, ejecutar `git hash-object` sobre cada destino y exigir el `preimage_git_blob` del manifiesto.
4. Copiar únicamente los cuatro WebP de los dos objetos con `apply: true`.
5. Verificar los cuatro SHA-256 y que `git diff --name-only` contenga exactamente cuatro rutas.
6. Generar `git diff --binary --full-index` y registrar su SHA-256. No aplicar el diff a una rama activa.
# Accesibilidad y foco
La base fija el catálogo ES/EN en el blob `b8f945dde536f27ce37d08f385887a6732c82dd5`, el mapa de medios en `465be335e48e2b3fc6d8766a6ac6e420b8dd3e7d` y `OwnExerciseMedia.tsx` en `a0ebdd94dfbeeae5f174d68eaef640ddb5fcfdc6`. El mapa ya apunta a los destinos correctos y las imágenes conservan `accessible={false}`; no se añaden paradas de foco ni se modifica TypeScript.
# Evidencia de la ejecución local
Antes de que la PC se desconectara se generó `come-feliz-sw15-exact-pairs-eligible-2-of-4.patch`, de 6 655 942 bytes y SHA-256 `eb382a0549b8486f656440efff60780761331b3c93d3253fc11929587951eb81`. `git apply --check` pasó y el parche se aplicó en un segundo worktree limpio; las cuatro salidas reprodujeron sus hashes. Ese archivo sigue local y no se declara subido a Biblioteca.
La revisión de los ocho WebP fue de archivo a tamaño completo. Marcos autorizó el conjunto mostrado, pero la autorización no anula la condición posterior de no sustituir variantes que no coinciden. No se reclama triple chequeo independiente, prueba de app, prueba de teléfono, merge, push ni publicación. Los tres pilotos enviados a Higgsfield no forman parte de esta entrega.
