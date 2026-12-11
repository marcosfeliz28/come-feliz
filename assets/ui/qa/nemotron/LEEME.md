# Código de la app para Nemotron (candidata 27, `0e7efd29`)
Bundle único (80 MB): `come-feliz-codigo-c27-0e7efd29.bundle`, SHA-256 `810e75e87730135169a8557fc3a0c31d0ff022d6941354e64fb64495e0acc37b`. Es incremental sobre `6c3dc7218b54c9a8ade13c8283242f2167acce00`, que ya está en la rama `claude/expo-calorie-counter-app-8ltevm`.
Pasos (PowerShell, en tu clon de marcosfeliz28/come-feliz):
1. `git fetch origin claude/expo-calorie-counter-app-8ltevm`
2. `git checkout -b nemotron/trabajo-1 6c3dc7218b54c9a8ade13c8283242f2167acce00`
3. `git fetch <ruta-al>\come-feliz-codigo-c27-0e7efd29.bundle HEAD:refs/heads/c27` (o `git bundle unbundle`)
4. `git merge --ff-only c27` (o `git checkout c27`). Verifica con `git rev-parse HEAD` = `0e7efd29...`.
5. `npm ci --ignore-scripts`, luego T2 (tsc, jest, verify:qa-config, verify:store).
