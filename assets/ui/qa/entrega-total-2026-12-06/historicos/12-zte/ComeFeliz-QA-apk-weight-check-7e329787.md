# Come Feliz QA: comprobacion reproducible de peso

## Alcance

Preparado para el APK QA exacto de fuente `7e329787`:

- Tamano esperado: `273879351` bytes.
- SHA-256 esperado: `3524A977C2D0AEBD7666C7E2D772724A488A708C2510BF476E0972DC268045B5`.
- Paquete declarado: `com.marcosfeliz.comefeliz.qa`.

No se encontro el APK exacto en la nube al buscar por la huella, `app-release.apk` y `7e329787`. Por ello este informe no inventa medidas internas reales ni usa otro APK como sustituto.

## Ejecucion cuando el APK exacto este disponible

```bash
python3 apk_weight_audit.py /ruta/al/app-release.apk \
  --expect-size 273879351 \
  --expect-sha256 3524A977C2D0AEBD7666C7E2D772724A488A708C2510BF476E0972DC268045B5 \
  --output resultado-peso-7e329787.json
```

El script es de solo lectura respecto del APK. Calcula:

1. Tamano exacto del contenedor APK y SHA-256.
2. Suma de `ZipInfo.compress_size` por ABI bajo `lib/<abi>/`.
3. Tamano descomprimido por ABI como contexto.
4. Bytes comprimidos y descomprimidos de cada entrada `.mp4`.
5. Suma de payload comprimido, overhead del contenedor ZIP y las veinte entradas de mayor peso comprimido.

`compressed_bytes` representa el payload dentro del ZIP y excluye cabeceras locales/directorio central. `apk_exact_bytes` es el archivo APK completo. No son la misma metrica.

## Comparacion controlada opcional

```bash
python3 apk_weight_audit.py base.apk --compare candidata.apk \
  --output comparacion-peso.json
```

La atribucion solo se marca como controlada si:

- ambos APK contienen exactamente el mismo conjunto de rutas ZIP; y
- `AndroidManifest.xml` compilado tiene el mismo SHA-256.

La identidad binaria del manifiesto es una comprobacion conservadora de que permisos y configuracion compilada no cambiaron. Si falla cualquiera de las dos condiciones, el script declara la comparacion no controlada.

El informe separa expresamente:

- delta de bytes del APK completo;
- delta de bytes comprimidos de MP4 dentro del APK;
- delta de bibliotecas nativas;
- delta de overhead ZIP; y
- parte del delta del APK no explicada por MP4.

El peso del clip fuente antes de empaquetar no se puede derivar del APK ni debe confundirse con el peso del APK.

## Prueba sintetica

```bash
python3 apk_weight_audit.py --self-test > fixture-self-test.json
```

El fixture crea dos ZIP/APK pequenos y temporales con:

- manifiesto sintetico identico;
- una biblioteca en `arm64-v8a`;
- una biblioteca en `x86_64`;
- un MP4 ficticio almacenado sin compresion; y
- un archivo de texto.

Solo cambia el MP4 ficticio. La prueba exige dos ABI detectadas, arbol/manifiesto iguales y una diferencia exacta de 300 bytes tanto en el MP4 comprimido como en el APK.

Resultado observado en nube: `PASS`.

- APK sintetico izquierdo: 1,185 bytes; MP4 dentro del APK: 500 bytes comprimidos.
- APK sintetico derecho: 1,485 bytes; MP4 dentro del APK: 800 bytes comprimidos.
- Delta APK: 300 bytes.
- Delta MP4 comprimido: 300 bytes.
- Delta nativo: 0 bytes.
- Overhead ZIP diferencial: 0 bytes.
- Arbol de entradas identico: si.
- Manifiesto compilado sintetico identico: si.
- ABI detectadas: `arm64-v8a` y `x86_64`.

SHA-256 del script probado: `3A007B6A803067B08B761823082B45DF866B78BF2DAC0FDC9721BA227E9C294B`.

## ABI unica futura

No se recomienda ni solicita otro build. Una futura variante de una sola arquitectura queda reservada hasta leer, con autorizacion especifica, la lista ABI real del ZTE. Este informe no infiere el hardware ni selecciona ABI.

## Limites

- Sin compilacion, instalacion, cambios en Gradle ni transcodificacion.
- Sin Windows, ADB o ZTE.
- Sin APK real disponible: no hay medicion interna real de `7e329787` en este turno.
