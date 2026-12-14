# Candidata 50 (18d2729c)

Base: candidata 49 (c899825d). Bundle: `candidata-50-18d2729c.bundle` SHA-256 `9ee8a380e8640b48d9c91c17ece3596948f0cc1be561374cfc48892ad154e61d`. Aplicar: `git fetch candidata-50-18d2729c.bundle wt/cand11:cand50`. Solo textos.

Cinco cambios que ChatGPT cotejo contra la accion real del codigo (`docs/entregas-dot/I18N-9-COTEJO-COMPONENTES.md`): `photo.addSelected` («Add {{count}} to your diary»), `weight.chartTitle` («Weight history»), `plateBuilder.intro`, `macrosArea.helpPrivacy` (es) y `whatToEat.preferencesNote` (es; avisa de revisar ingredientes y alergias sin prometer filtro). NO aplicados por decision del cotejo: `diary.saveMeal` (el boton real usa otra clave), `settings.dataHint` (cambio parcial), `compareRecords.metric.volume` (el titulo no puede fijar kg: depende de las unidades del perfil) y `plans.guideTitle` (la guia de ejemplo es de 21 dias).
Verificado: tsc 0; jest completo verde. NO revisado en pantalla (largo de texto).
