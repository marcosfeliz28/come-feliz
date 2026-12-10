# QA encargo 60: fotos de ejercicios de Drive (fase 1)

**Origen:** las dos carpetas de Drive, bajadas como ZIP el 10 de diciembre de 2026 y descomprimidas fuera del repo, en la PC.

| Carpeta | Archivos | PNG |
|---|---|---|
| «Ejercicio del cuerpo frontal» | 224 | 218 |
| «Ejercicio del cuerpo de espalda» | 12 | 12 |

**Notas sobre las carpetas:**
- La carpeta «frontal» trae también las fotos de espalda (`02-Espalda-…`) y del resto de músculos.
- **Los 22 `IMG_57xx.PNG` no son fotos de ejercicios.** Son 12 en la carpeta de espalda y 10 en la frontal: capturas de las listas de otra app de ejercicios, sacadas del teléfono. Quedan en el manifiesto como referencia, pero **no se convirtieron ni se suben como imágenes**.
- La carpeta «frontal» trae además 6 archivos que no son fotos: 3 `.docx` (bitácora, entrega y mapa), un `.zip`, un `.md` y un `.patch`. No se tocaron.

## Resultado
- **208 fotos de ejercicios.**
- **Pares completos:**
  - 100 pares de inicio y fin (alta/baja, inicio/fin o INICIO/FIN).
  - El 180 tiene «fase-final» en lugar de «fin»; se contó como par.
- **Huérfanos: 0.**
- **Fotos sin fase, a revisar a mano:**
  - `01-Pecho-12-fondos-paralelas-no-asistidos-diptico-CANDIDATO.png`
  - `01-Pecho-13-pullover-transversal-mancuerna-diptico-CANDIDATO.png`
  - `01-Pecho-press-inclinado-mancuernas-fase-baja-v2-agarre.png`: otra versión de la fase baja.
  - `07-Isquiotibiales-179-…-fase-alta-corregida-v3.png`: versión corregida; decide cuál queda.
- **Hay versiones repetidas del mismo ejercicio y fase**, por ejemplo `-FIN.png` y `-FIN-v2.png`, o `-v3`. Hay que elegir una antes de ponerlas en la app.
- **Duplicados por SHA-256: 0.**
- **Tamaños:** no hay un tamaño único.
  - El más común es 1122×1402.
  - Le siguen 1536×1024 (65 fotos), 1199×1312 (18), 1024×1536 (18) y 1448×1086 (4).
  - Hay pocas de otros tamaños: 875×887, 1774×887, 1240×1269, 1230×1278, 1672×941, 1254×1254 y 1220×1289.
  - Mezclan horizontales y verticales, así que en la app hará falta recortar o encuadrar igual.

## Archivos subidos
- `assets/ui/qa/encargo-60/manifest.csv`: 230 filas (las 208 fotos y las 22 capturas). Columnas: carpeta, nombre, ancho, alto, bytes, SHA-256 del original y nota.
- `assets/ui/qa/encargo-60/planchas/plancha-01…18.jpg`:
  - 12 fotos por plancha (4 × 3), con el nombre debajo de cada una;
  - en orden por nombre;
  - unos 400 px por foto.
- `assets/exercises/dot-fase1/*.webp`: 208 WebP, de 1280 px en el lado largo y calidad 80, con el mismo nombre. Pesan 18,2 MB en total, unos 88 KB por foto, por debajo de los 150–250 KB esperados.
- Los PNG originales quedan en la PC, en `cf-noche\e60\drive\`, sin borrar.

No se tocó la app ni el ZTE.
