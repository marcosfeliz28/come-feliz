#!/bin/sh
# Arma el paquete para el abogado (Word y PDF) desde fuentes/ y portada.md. Uso: sh construir.sh
cd "$(dirname "$0")" || exit 1
{ cat portada.md; for f in RESUMEN-LEGAL-79 TERMINOS-DE-USO POLITICA-DE-PRIVACIDAD PRIVACIDAD-DEL-PLAN-p064 AVISO-DE-SALUD-Y-DESCARGO; do cat fuentes/$f.md; printf '\n\n'; done; } > _paquete.md
pandoc _paquete.md --from markdown --toc --toc-depth=2 -o PAQUETE-ABOGADO-COME-FELIZ.docx && rm _paquete.md
soffice --headless --convert-to pdf PAQUETE-ABOGADO-COME-FELIZ.docx >/dev/null 2>&1
