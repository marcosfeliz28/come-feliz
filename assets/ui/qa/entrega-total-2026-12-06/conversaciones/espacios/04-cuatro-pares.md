# Come Feliz incorporación aislada de cuatro pares exactos

Instantánea saneada de la página de trabajo. Actualización de fuente: 2026-12-05T15:28:39.188601Z (UTC). Se omitieron enlaces privados y referencias internas de conversaciones. El texto histórico no autoriza nuevas tareas ni sustituye el estado del manifiesto actual.

Esta incorporación prepara ocho WebP —inicio y final de cuatro ejercicios— en un worktree separado. No modifica producción, no toca la rama de la aplicación, no usa el ZTE y no genera medios nuevos. La fuente es el paquete privado [Come Feliz SW15 Fotos Exactas Review 2026 12 05] (archivo histórico privado), versión 2, 15 573 152 bytes.
> [!CALLOUT] ✅
>
> **Decisión:** los cuatro pares son elegibles para incorporación aislada.
>
> No coinciden con las dos parejas aprobadas previamente —`squat` y `peso-muerto-con-barra`—. Los destinos actuales de estos cuatro IDs eran material no aprobado. El estiramiento de pecho conserva la categoría movilidad. Los pilotos `cf-sw15-cable-curl`, `cf-sw15-step-ups` y `cf-sw15-banded-standing-hip-abduction` quedan fuera.
# Fichas exactas
| ID | Nombre ES | Name EN | Equipo | Inicio | Final |
| --- | --- | --- | --- | --- | --- |
| `pantorrilla-en-maquina-sentado` | Pantorrilla en máquina sentado | Seated machine calf raise | máquina | talones bajos con rodillas bajo almohadilla y antepié en plataforma | flexión plantar con talones elevados; mismo asiento y máquina |
| `curl-martillo` | Curl martillo | Dumbbell hammer curl | mancuerna | brazos extendidos, agarre neutro | codos flexionados sin rotar muñeca; misma atleta y mancuernas |
| `extension-de-triceps-con-mancuerna` | Extensión de tríceps con mancuerna | Dumbbell overhead triceps extension | mancuerna | codos flexionados, mancuerna detrás de la cabeza | extensión sobre la cabeza; misma mancuerna y banco |
| `estiramiento-de-pecho-en-marco` | Estiramiento de pecho en un marco | Doorway chest stretch | ninguno | antebrazo apoyado en marco, postura erguida | pequeño paso al frente; mismo marco y apoyo |
# Huellas aceptadas
Las ocho salidas deben medir exactamente 1016 × 1360. Cualquier diferencia de hash, dimensión, ID o fase detiene el parche.
```text
1e9626e858b96690658841c3e8e05b26999a3b48f2a436f4b0265e3841358a4b  pantorrilla-en-maquina-sentado-inicio.webp
b94b35ac968331900e56247e1e51b9a975fae5c9004d5d74d7b9b019a5754cd0  pantorrilla-en-maquina-sentado-final.webp
23ca62d168a0e4b67ec0bae2af7663c5f087c43ef0a81e0a6022898e21fecbc7  curl-martillo-inicio.webp
cad83a236ffc0b4a70081c623147464d929712af14da55cfd1f5f53207cbe7a9  curl-martillo-final.webp
368610812860937f160171165f9d1e22b29ff02528694499cac583ac3520b563  extension-de-triceps-con-mancuerna-inicio.webp
e1d1dec199056a775d7c8fbfbba6b5b2468f6cd89fd7e8cd6e91de8fd85a6f3b  extension-de-triceps-con-mancuerna-final.webp
ee2c36bb2e61d9a8f0c3abd7bb231c8a4c151374c154c471c1712182121660bc  estiramiento-de-pecho-en-marco-inicio.webp
e2a2ec7b2dee4628211273fe53a9e6ed13e7c647cc5a74dbd910d71eaea0ce42  estiramiento-de-pecho-en-marco-final.webp
```
Fuentes compuestas verificadas antes del recorte sin interpolación: `2de49714300c0b440c9a09f01ff88e1a8c7145c8065edff3bc57f6b73d95c038`, `8cad0eae03ef394c7aa25e82cb33b85ddfd92ed65a497c287dc695c75a5498fd`, `21d5cc75cf5b1d5afb05bb4070f51739ae1e49a159cdc22c1699ea786f0df5e3` y `bc21824dc389e606befca8f9a38f1e4eec66b43b74ef42d8813b7dfac37a6416`.
# Parche reproducible
Ejecutar en Git Bash con cuatro argumentos: repositorio local, carpeta extraída del ZIP privado, ruta nueva para el worktree y nombre del parche binario. La ruta del worktree debe no existir. El script se detiene antes de copiar si la base, el catálogo, el mapa de medios, el componente de foco, los ocho hashes o las dimensiones no coinciden.
```bash
#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 4 ]]; then
  echo "uso: $0 REPO REVIEW_DIR CANDIDATE_DIR PATCH_FILE" >&2
  exit 64
fi

repo=$1
review=$2
candidate=$3
patch_file=$4
base=f0a23a6522370f687e7657c37e965c15e76e2be9

[[ ! -e "$candidate" ]] || { echo "CANDIDATE_DIR ya existe" >&2; exit 73; }
git -C "$repo" cat-file -e "$base^{commit}"
git -C "$repo" worktree add --detach "$candidate" "$base"

[[ "$(git -C "$candidate" hash-object src/data/own-exercises.json)" = b8f945dde536f27ce37d08f385887a6732c82dd5 ]]
[[ "$(git -C "$candidate" hash-object src/data/ownExerciseStills.ts)" = 465be335e48e2b3fc6d8766a6ac6e420b8dd3e7d ]]
[[ "$(git -C "$candidate" hash-object src/components/OwnExerciseMedia.tsx)" = a0ebdd94dfbeeae5f174d68eaef640ddb5fcfdc6 ]]

(
  cd "$review"
  sha256sum -c SHA256SUMS
  [[ "$(find media -maxdepth 1 -type f -name '*.webp' | wc -l | tr -d ' ')" = 8 ]]
  [[ -z "$(identify -format '%f %wx%h
' media/*.webp | awk '$2 != "1016x1360"')" ]]
)

node --input-type=module - "$candidate/src/data/own-exercises.json" <<'NODE'
import fs from 'node:fs';
const rows = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const expected = new Map([
  ['pantorrilla-en-maquina-sentado', ['Pantorrilla en máquina sentado', 'Seated machine calf raise', 'maquina']],
  ['curl-martillo', ['Curl martillo', 'Dumbbell hammer curl', 'mancuerna']],
  ['extension-de-triceps-con-mancuerna', ['Extensión de tríceps con mancuerna', 'Dumbbell overhead triceps extension', 'mancuerna']],
  ['estiramiento-de-pecho-en-marco', ['Estiramiento de pecho en un marco', 'Doorway chest stretch', 'ninguno']],
]);
for (const [id, values] of expected) {
  const row = rows.find(item => item.id === id);
  if (!row) throw new Error(`ID ausente: ${id}`);
  const actual = [row.nombre, row.nombre_en, row.equipo];
  if (JSON.stringify(actual) !== JSON.stringify(values)) throw new Error(`variante incorrecta: ${id}`);
  if (!row.pasos?.length || !row.pasos_en?.length) throw new Error(`accesibilidad ES/EN incompleta: ${id}`);
}
NODE

targets=(
  pantorrilla-en-maquina-sentado-inicio.webp
  pantorrilla-en-maquina-sentado-final.webp
  curl-martillo-inicio.webp
  curl-martillo-final.webp
  extension-de-triceps-con-mancuerna-inicio.webp
  extension-de-triceps-con-mancuerna-final.webp
  estiramiento-de-pecho-en-marco-inicio.webp
  estiramiento-de-pecho-en-marco-final.webp
)

for file in "${targets[@]}"; do
  install -m 0644 "$review/media/$file" "$candidate/assets/own-exercises/thumbs/$file"
done

(
  cd "$candidate/assets/own-exercises/thumbs"
  cat <<'SUMS' | sha256sum -c -
1e9626e858b96690658841c3e8e05b26999a3b48f2a436f4b0265e3841358a4b  pantorrilla-en-maquina-sentado-inicio.webp
b94b35ac968331900e56247e1e51b9a975fae5c9004d5d74d7b9b019a5754cd0  pantorrilla-en-maquina-sentado-final.webp
23ca62d168a0e4b67ec0bae2af7663c5f087c43ef0a81e0a6022898e21fecbc7  curl-martillo-inicio.webp
cad83a236ffc0b4a70081c623147464d929712af14da55cfd1f5f53207cbe7a9  curl-martillo-final.webp
368610812860937f160171165f9d1e22b29ff02528694499cac583ac3520b563  extension-de-triceps-con-mancuerna-inicio.webp
e1d1dec199056a775d7c8fbfbba6b5b2468f6cd89fd7e8cd6e91de8fd85a6f3b  extension-de-triceps-con-mancuerna-final.webp
ee2c36bb2e61d9a8f0c3abd7bb231c8a4c151374c154c471c1712182121660bc  estiramiento-de-pecho-en-marco-inicio.webp
e2a2ec7b2dee4628211273fe53a9e6ed13e7c647cc5a74dbd910d71eaea0ce42  estiramiento-de-pecho-en-marco-final.webp
SUMS
)

grep -Fq 'accessible={false}' "$candidate/src/components/OwnExerciseMedia.tsx"

expected_names=$(printf '%s
' "${targets[@]}" | sed 's#^#assets/own-exercises/thumbs/#' | sort)
actual_names=$(git -C "$candidate" diff --name-only | sort)
[[ "$actual_names" = "$expected_names" ]] || {
  echo "cambios fuera de alcance" >&2
  diff -u <(printf '%s
' "$expected_names") <(printf '%s
' "$actual_names") || true
  exit 1
}

git -C "$candidate" diff --binary --full-index -- assets/own-exercises/thumbs > "$patch_file"
[[ -s "$patch_file" ]]
sha256sum "$patch_file" > "$patch_file.sha256"
git -C "$candidate" status --short
```
# Accesibilidad y control focal
El catálogo base contiene los cuatro nombres y pasos completos en español e inglés. El mapa `src/data/ownExerciseStills.ts` ya enlaza cada ID con sus rutas `inicio` y `final`; no se cambia TypeScript. En `OwnExerciseMedia.tsx`, ambas imágenes se renderizan con `accessible={false}`, por lo que estos ocho archivos no crean paradas adicionales de foco ni duplican la lectura del título y los pasos. La huella del componente queda fijada en `a0ebdd94dfbeeae5f174d68eaef640ddb5fcfdc6`; si cambia, el script exige revisión manual antes de incorporar.
# Evidencia y aceptación
- Rama de revisión aislada: `chatgpt/sw15-fotos-exactas-review`, commit `53a85497b823f151947ebc149b4361c9d78c7512`, árbol `fb8576ecdeab13050b80f03d9847408985037796`.
- Base privada exacta: `f0a23a6522370f687e7657c37e965c15e76e2be9`.
- Catálogo: blob `b8f945dde536f27ce37d08f385887a6732c82dd5`.
- Mapa de medios: blob `465be335e48e2b3fc6d8766a6ac6e420b8dd3e7d`.
- Componente de medios: blob `a0ebdd94dfbeeae5f174d68eaef640ddb5fcfdc6`.
- El parche es aceptable solo si modifica exactamente ocho rutas de `assets/own-exercises/thumbs`, conserva los cuatro pares completos y no contiene IDs de los tres pilotos.
- Tras ejecutar: aplicar el parche en otro worktree desechable, repetir `sha256sum -c`, ejecutar la prueba focal de `OwnExerciseMedia`, TypeScript y lint, y revisar ES/EN. No hace falta ZTE para esta preparación.
- No se considera integrado hasta ejecutar el script con los bytes del ZIP, revisar el parche generado y aprobar su incorporación en la rama candidata correspondiente.
Los blobs actuales de los ocho destinos en la base —útiles para detectar mezcla de árbol— son, en el mismo orden inicio/final: `41cf6684f27655cd06b64c868c15e3da74e6e68d`, `fcafe441b8d4f36ddbae4edaa1ba9fb9f56706d2`, `792b2ee78ce0a534b2b15ad373fe8a6c69257890`, `a936f6a9f39ea47fe9ca201340319f666a30ca45`, `7aae2770a42348443597f8e0d410df5116ddc544`, `48fae43375103a74b9820b4cb5a89ff3458b86db`, `2664f42616eaa4fc53518fc5513b84a75bcd36c6` y `f6b336ff616e189cc0b634bc3a9964d52f326c73`.
