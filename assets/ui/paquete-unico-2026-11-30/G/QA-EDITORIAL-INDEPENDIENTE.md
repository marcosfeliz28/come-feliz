# QA editorial independiente — bloque G

Fecha: 2026-11-30  
Alcance: G1 claro/oscuro a 390 × 844 y 320 × 700 CSS px (@2x), fuente HTML/CSS, especificación; G2 máster y derivados 1200 × 800 / 800 × 800.  
Dictamen global: **PASS G1 / PASS G2**.

## Dictamen ejecutivo

- **G1 — PASS.** La composición, la jerarquía, los datos rotulados, la cabecera y el reflujo de la tarjeta pasan en los cuatro PNG actuales. La marca `Come Feliz` y el control circular de perfil están presentes tanto en claro como en oscuro.
- **G2 — PASS.** La fotografía es fotorrealista, dominicana, sin texto ni marcas. Los dos recortes preservan pollo, arroz, habichuelas y aguacate y son derivados píxel por píxel de las transformaciones declaradas en `derive-g2.py`.

## G1 — revisión por archivo

| Archivo | Dictamen | Evidencia |
|---|---|---|
| `G1-tu-dia-light-390@2x.png` | PASS | 780 × 1688 RGB. Marca, perfil, selector Hoy, chip ilustrativo, cifras, barras, CTA y las cinco pestañas están completos. Jerarquía editorial clara y sin colisiones. |
| `G1-tu-dia-dark-390@2x.png` | PASS | 780 × 1688 RGB. Reabierto directamente sobre los bytes actuales: `Come Feliz` es visible en la caja aproximada x 40–326 / y 40–96; el perfil circular ocupa x 648–744 / y 32–128. Selector Hoy, tarjeta y navegación mantienen la misma estructura del tema claro. |
| `G1-tu-dia-light-320@2x.png` | PASS | 640 × 1400 RGB. Chip, anillo, cifras, barras y CTA permanecen completos. `Ejercicios` refluye en dos líneas dentro de su celda, tal como permite la especificación, sin invadir otras pestañas. |
| `G1-tu-dia-dark-320@2x.png` | PASS | 640 × 1400 RGB. Reabierto directamente sobre los bytes actuales: la marca aparece desde x 32 / y 30 y el perfil circular en x 516–612 / y 24–120. Tarjeta, chip, cifras, barras y navegación conservan el reflujo esperado. |
| `G1-tu-dia-final.html` | PASS de fuente | Contiene la marca, el botón de perfil, `DATOS ILUSTRATIVOS`, los valores de ejemplo y la navegación exacta `Macros / Ejercicios / Registrar / Planes / Coach`. Macros está activo y Registrar ocupa el centro. |
| `G1-tu-dia-final.css` | PASS de fuente | Define composición propia a 320, texto funcional ≥16 px, contraste temático, objetivos táctiles y reducción de movimiento. La salida actual conserva cabecera y estructura en ambos temas. |
| `SPEC-G.md` | PASS | Describe correctamente navegación, tipografía, colores, 390/320 y límites; los cuatro PNG actuales satisfacen la paridad de contenido comprobada. |

### Contenido, contraste y datos

- Los datos están explícitamente rotulados `DATOS ILUSTRATIVOS`; no se presentan como registros personales o resultados reales.
- Contraste calculado desde los tokens declarados: tinta/tarjeta 11.73:1 y secundario/tarjeta 5.05:1 en claro; tinta/tarjeta 13.50:1 y secundario/tarjeta 8.47:1 en oscuro. Los acentos alcanzan 5.38:1 y 8.54:1 respectivamente.
- La navegación visible conserva los cinco nombres correctos. A 320, el corte interno de `Ejercicios` es legible y no solapa, aunque sigue siendo una solución editorial compacta que conviene observar en la recaptura final.
- El HTML/CSS es editable; los PNG se evaluaron únicamente como referencias visuales.

## G2 — fotografía y recortes

| Archivo | Dictamen | Evidencia |
|---|---|---|
| `G2-plato-dominicano-master.png` | PASS | 1536 × 1024 RGB. Pollo con fibra y tostado creíbles, arroz con granos diferenciados, habichuelas con volumen y salsa natural, aguacate con textura y cortes coherentes; cerámica moteada, piedra y lino físicamente diferenciados. |
| `G2-plato-dominicano-1200x800.png` | PASS | Recorte horizontal equilibrado; conserva el plato completo y los acentos de lino/terracota sin cortar alimentos esenciales. Coincide píxel por píxel con la transformación declarada desde el máster. |
| `G2-plato-dominicano-800x800.png` | PASS | El encuadre cuadrado acerca el alimento sin excluir ninguno de los cuatro componentes. El borde del plato queda parcialmente próximo al marco, pero no compromete la lectura. Coincide píxel por píxel con la transformación declarada. |

No se observan texto, marcas, logotipos, paquetes, manos, afirmaciones de salud, halos de enfoque agresivo ni apariencia plástica.

## SHA-256 de los bytes auditados

| Archivo | SHA-256 |
|---|---|
| `G1-tu-dia-light-390@2x.png` | `4765f74d1d0d03643e3937df6d05307d5b390a6f3b79a4416fcdf6fcb5af9cfe` |
| `G1-tu-dia-dark-390@2x.png` | `5574bbf6ce9533db6d97e6acb2364721d695c0ef31b050488d353f5822560b4a` |
| `G1-tu-dia-light-320@2x.png` | `67dde9710b1b51fe314bbea706d497dcdffa1823f4a63050c17f2bc671c95bbb` |
| `G1-tu-dia-dark-320@2x.png` | `50f0ce16c216216230e49ed2a2c04e4aeea9b4fd4f03216fddcc09f63668d93e` |
| `G1-tu-dia-final.html` | `32a2f9aff57aafab24192cc1a3e263b3c506a38673cd2cfbcc456a6e30fac417` |
| `G1-tu-dia-final.css` | `251d3bd17fb58196b72196b37f67b4924eb010f6369787b8ad8c946b9b75fed2` |
| `SPEC-G.md` | `f314dc182fb6c82033ee6bc4f85b1ce2005ae34b37796b2abee3cdaf74299818` |
| `G2-plato-dominicano-master.png` | `1c68c6e111804500ff6973993513deb6ebd883a2a417b80a86df454b0744cd55` |
| `G2-plato-dominicano-1200x800.png` | `4854229e2391db76ee183516aa4f004a03217d17501798b2021225fe3d8dea4c` |
| `G2-plato-dominicano-800x800.png` | `5b74a2c147913baac4f317acd50a1fb29790da6c95e8de56f1c7d7c8684b029e` |

## Confirmación de la cabecera oscura

La revisión final se hizo reabriendo directamente `G1-tu-dia-dark-390@2x.png` y `G1-tu-dia-dark-320@2x.png`, no a partir de recortes temporales. Ambas huellas coinciden con las registradas arriba y ambos archivos muestran marca, perfil y selector. No queda una corrección editorial pendiente en estos bytes.

## Límites

Esta auditoría acredita archivos y render estático local. No acredita integración, app, iOS/Android, teléfono, escalado nativo de texto, cálculos nutricionales, publicación ni coste de generación.
