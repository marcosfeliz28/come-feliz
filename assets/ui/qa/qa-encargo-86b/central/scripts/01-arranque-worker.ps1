# RECONSTRUIDO (no es un archivo original: el arranque se hizo con comandos sueltos; el comando exacto esta documentado
# en central85\evidencia86\B-pasos-pendientes.txt, paso 1). Worker LOCAL con D1 local; nunca --remote ni deploy.
# Ejecutar desde central85\entrega86b\scripts. Las variables (TOKEN_SECRET, ADMIN_PASSWORD, COACH_APP_PUBLIC_KEY, COACH_BOX_KEY,
# COACH_MESSAGES_ENABLED, CHAT_ENABLED) las lee wrangler de cand82\server\.dev.vars (ignorado por git; lo escribe keygen.ts):
#   TOKEN_SECRET=<VARIABLE_DE_ENTORNO>  ADMIN_PASSWORD=<VARIABLE_DE_ENTORNO>  COACH_APP_PUBLIC_KEY=<VARIABLE_DE_ENTORNO>  COACH_BOX_KEY=<VARIABLE_DE_ENTORNO>
Set-Location ..\..\..\cand82\server
node node_modules/wrangler/bin/wrangler.js dev --local --port 8799 --ip 127.0.0.1 --persist-to ../../central85/state
