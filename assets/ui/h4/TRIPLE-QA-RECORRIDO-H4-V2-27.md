# H4 V2 · Tres pases sobre los bytes finales

**Manifiesto final SHA-256:** `eaa5f5b9b1bd7cb6b5da732ae7f07123ad32e6961913afc48d81466c455a8a1d`. Fecha: 27 nov 2026. Candidato no aprobado ni integrado.

| Pase | Evidencia | Atlas 01/02 | Zona 03/04 | Portada 05/06 | Error 07/08 |
| --- | --- | --- | --- | --- | --- |
| A · autor técnico | Render local con Chrome, 40/40 PNG 2× y dimensiones comprobadas; revisé las ocho principales y controles a 320 con desplazamiento. Cotejé IDs y rutas en Claude `939186b`, originales separados y fuentes. | REVISAR control 44 px y selección activa | PASS archivo | PASS archivo | PASS archivo |
| B · editorial independiente | Reabrió los ocho PNG principales finales de 390, foto aprobada de Dorsales y poster 28; verificó atlas neutro, motivo completo, lectura y control de video despejado. | PASS editorial de la vista neutra | PASS archivo | PASS archivo | PASS archivo |
| C · producto independiente | Abrió los 40 PNG finales, cotejó 40/40 hashes, estados y desplazamiento 320/390 en ambos temas; contrastó `lats`, `remo-a-una-mano`, el medio mapeado y los textos exactos con la app. | REVISAR `summary` de 44 px | PASS archivo | PASS archivo | PASS archivo |

El primer pase B señaló que el atlas forzado a `lats` pintaba una franja central que no demostraba selección correcta de dorsales; el autor lo devolvió al estado neutro y B/C revisaron los nuevos bytes. El primer pase C encontró una acción de apertura redundante, título/pasos abreviados y copy de error distinto; se corrigieron. La última corrección alineó el botón con «Ver la demostración» y se revisaron de nuevo las capturas finales.

**Hallazgo abierto:** «Créditos del modelo 3D» viene dentro del `atlas.html` existente con `min-height:44px`; el umbral móvil del proyecto es 48 px. No se cambió el atlas instalado ni se atribuyó PASS completo al flujo. El wrapper visual y el de Claude no tienen el mismo blob, aunque el inventario de geometría cotejado por C coincide. Quedan por probar la selección anatómica activa, retorno por navegación, WebView nativo, reproducción del MP4, movimiento reducido y teléfono. El prototipo HTML no reproduce ni navega.
