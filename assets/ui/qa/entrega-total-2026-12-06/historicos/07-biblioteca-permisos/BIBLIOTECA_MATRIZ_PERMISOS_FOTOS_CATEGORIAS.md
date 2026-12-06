# Biblioteca: matriz de enlace de permisos para fotos de categorías

Estado de este documento: **preparado para enlazar evidencia; no acredita autorización de publicación por sí solo**.

Esta matriz cubre únicamente las nueve categorías y sus 18 derivados WebP actuales. El PDF o libro dominicano se controla en `docs/BIBLIOTECA_PDF_DOMINICANO_PENDIENTE.md` y no hereda permisos de estas fotografías.

## Evidencia comprobada y límite

- El propietario declaró el 3 de diciembre de 2026 que ya consiguió y conserva los permisos de los suplementos. Registro de conversación: conversación privada de Come Feliz, 2026-12-03 06:18:37 UTC.
- Esa declaración no incluyó archivos adjuntos ni un localizador de la autorización escrita. Acredita que el propietario afirma tener los permisos; no permite comprobar todavía qué empresa, imagen, territorio, duración o usos cubre cada documento.
- Los 18 SHA-256 de esta tabla se copian del manifiesto existente `assets/supplements/category/sources.json`, ya cotejado para los dos archivos de cada categoría. No se recalcularon en esta tarea.
- `reuse_rights_clearance.status` permanece en `pending`. Ninguna fila se declara `cleared` hasta que una persona identificada revise el permiso escrito y enlace su ubicación.

## Matriz de los 18 archivos

| Categoría del manifiesto | Fuente identificada | Archivo 384 | SHA-256 384 | Archivo 1024 | SHA-256 1024 | Evidencia escrita que debe enlazarse | Usos `app` + `store` comprobados | Revisor / fecha | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `proteinas` | Optimum Nutrition | `assets/supplements/category/thumbs/proteinas.webp` | `377e76943f03d9094e8031360f0a8440cfbe68761314a0f3aac40b108f6b028a` | `assets/supplements/category/webp/proteinas.webp` | `d89af4e60fe0a1d5ba63360c7af8e08e61738589c062c047c9a9fb4ce1d7f05a` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `aminoacidos` | NOW Foods | `assets/supplements/category/thumbs/aminoacidos.webp` | `3f1be5009c080277882754b69d46d69f71a3c0e210a706f05c8f217ebbd8d8ff` | `assets/supplements/category/webp/aminoacidos.webp` | `c483c19d16ea9fea0fa7af6036a7df71491e357a5931efce54193f40580f8812` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `vitaminas` | Thorne | `assets/supplements/category/thumbs/vitaminas.webp` | `c0d10e432076c1fd0098a418f3213a2e79fe75e267e8efdc7964065270709f28` | `assets/supplements/category/webp/vitaminas.webp` | `c871adb5b80ca37e4fe51ebed94cd5cf1e1f329ee3b8aa046c7e193fc3c29173` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `minerales` | NOW Foods | `assets/supplements/category/thumbs/minerales.webp` | `86158ae8c6bb57d520ab4ad3ba10ce570a8ed7b9fdad7b16661d2ea89143ee00` | `assets/supplements/category/webp/minerales.webp` | `17d5e64e5cdf9a68ced5bae084833538bf554452cfbd4661220d31d6bb347725` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `acidos-grasos` | Klean Athlete | `assets/supplements/category/thumbs/acidos_grasos.webp` | `3f9a7bbe6d65d932a5a47456d84bb7594bb2dc64926a85ab206190760dbfc63e` | `assets/supplements/category/webp/acidos_grasos.webp` | `68586ed49687248f8ddc331fba68ea1a352c20f6d405eb86967a368b4e53aa74` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `rendimiento` | Thorne | `assets/supplements/category/thumbs/rendimiento.webp` | `4e1d4e5f98fe7a2947d896519e43a6e86511fa838c5ab9dab530cc534b1331e7` | `assets/supplements/category/webp/rendimiento.webp` | `181278d3b7c85812a881a8f1fe905f67bcbbe020d0a3fada4a0e57bf8b603efb` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `plantas` | Nature's Way | `assets/supplements/category/thumbs/plantas.webp` | `3cafd5b0f28753923677ac7972216513c25d4052f8fe91d5141e17c297a01e1d` | `assets/supplements/category/webp/plantas.webp` | `b0e8720e0821a7f17be0bfb51ae6820b95d93a426cab1d82639dd6e6f8238149` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `probioticos` | Klean Athlete | `assets/supplements/category/thumbs/probioticos.webp` | `eab13d88ae163886655f2bf10c35149282ac458e8d613b153dee46a61b60d98a` | `assets/supplements/category/webp/probioticos.webp` | `728a4611e23aad7204e07a790ba4cc3c13988a133819f872c7a72c58d5cf030b` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |
| `otros` | NOW Foods | `assets/supplements/category/thumbs/otros.webp` | `23da00d71606a45fbf40a8366753d1f5f4816679ecf56a424799bca3b4b4d947` | `assets/supplements/category/webp/otros.webp` | `418c1822e8366a4e2eacc41eec25aed905941e632e474f544b6d8cb3af146c08` | Pendiente: `evidence_uri` | No comprobado | Pendiente | Pendiente de enlace |

## Cómo cerrar cada fila sin volver a pedir permiso

1. Guardar o señalar el respaldo que el propietario ya posee mediante una ruta relativa dentro del repositorio o una URL HTTPS estable. No registrar contraseñas, enlaces temporales con credenciales ni datos personales innecesarios.
2. Un revisor identificado comprueba que el documento cubre la categoría y los dos SHA-256 de la fila, además de uso dentro de la app y en fichas/capturas de las tiendas.
3. Registrar en la evidencia de esa categoría `category`, `evidence_uri`, `permitted_uses: ["app", "store"]` y ambos valores en `covered_sha256`.
4. Solo después de cerrar las nueve filas, registrar `reviewed_by`, `reviewed_at` y cambiar el estado global a `cleared` en `assets/supplements/category/sources.json`.
5. Ejecutar `node scripts/check-supplement-photo-rights.mjs`. Un resultado estructural correcto no sustituye la revisión humana del documento.

El archivo `docs/BIBLIOTECA_MATRIZ_PERMISOS_FOTOS_CATEGORIAS.template.json` contiene la misma matriz en formato de trabajo. No es consumido por la compilación ni desbloquea la tienda.
