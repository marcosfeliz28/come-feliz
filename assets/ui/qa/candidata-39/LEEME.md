# Candidata 39 (ea184d28) · incremental sobre la 38 (3eb0c7a4)
- Perfil de build `qa-compras` (EXPO_PUBLIC_QA_DEMO_PLAN=1): plan de demostración LOCAL («Cliente Ejemplo (DEMO)»), sin red ni cobros, fuera de la tienda. Ver docs/QA-COMPRAS-PERFIL.md.
- Central: mensaje privado a cada cliente (coach-app/src/broadcastSend.ts y pantalla en «Mensajes para todos»); apagado mientras CHAT_ENABLED sea false. Reglas: cliente activo = plan personalizado vigente; horario 8:00-19:59 hora de Santo Domingo; 280 caracteres; tandas de 20 por minuto; segundo clic para enviar.
- SHA-256 del bundle: 0fbc1fd7f03526f6015824daa7b22de7cc1672aff9b7ac266711dcac2dfa1fa2
- Árbol: 5d93ecff6df54b697ad6bd26d7ad876d0aacbf3b
- Comprobaciones: tsc app, Central y servidor sin errores; jest 438 suites, 4718 OK, 2 omitidas; vitest servidor (envío y respaldo) 64 OK; verify:store OK (1701 archivos, 70 marcadores); verify:qa-config 0. NO probado en teléfono ni con la Central abierta.
