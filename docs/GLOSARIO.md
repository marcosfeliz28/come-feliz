# Glosario de Come Feliz

Fecha: 8 de diciembre de 2026 (L2-09). Fuente: `src/lib/serviceCatalog.ts` (el único catálogo, compartido por la app, el
servidor y la Central). Si un texto de la app no coincide con este glosario, manda el catálogo. La prueba
`src/lib/__tests__/glossaryTerms.test.ts` impide que vuelvan los términos prohibidos.

## Los 10 planes con coach (`PLAN_SKUS`)

| Nombre en la app | Duración | Producto de la tienda |
|---|---|---|
| Reto de 28 días: Secado | 4 semanas | `comefeliz_reto_secado` |
| Reto de 28 días: Aumento | 4 semanas | `comefeliz_reto_aumento` |
| Plan personalizado (Plan completo en la Central), 1 mes | 4 semanas | `comefeliz_plan_4` |
| Plan personalizado, 2 meses | 8 semanas | `comefeliz_plan_8` |
| Plan personalizado, 3 meses | 12 semanas | `comefeliz_plan_12` |
| Plan Glúteos, 1 mes | 4 semanas | `comefeliz_plan_gluteos_4` |
| Plan Glúteos, 2 meses | 8 semanas | `comefeliz_plan_gluteos_8` |
| Plan Glúteos, 3 meses | 12 semanas | `comefeliz_plan_gluteos_12` |
| Solo rutina, 1 mes | 4 semanas | `comefeliz_rutina_4` |
| Solo dieta, 1 mes | 4 semanas | `comefeliz_dieta_4` |

1 mes = 4 semanas = 28 días. Mientras dura, un plan da la Versión completa y quita los anuncios; un reto solo quita los
anuncios. Los planes con coach no incluyen fotos con IA.

## Las 3 herramientas (pago único, no vencen)

- **Macros Avanzada** (`comefeliz_macros_avanzada`): incluye 10 fotos con IA, una vez por cuenta.
- **Rutina Avanzada** (`comefeliz_rutina_avanzada`): aún no publicada.
- **Versión completa** (`comefeliz_completa`): las dos Avanzadas y 10 fotos con IA; se publica junto con Rutina Avanzada.

## El paquete de fotos

- **30 fotos con IA** (`comefeliz_fotos_30`): se suman a las que quedan y no vencen.

## Los coaches

- **Marcos Feliz** y **Génesis Vargas**, «coaches de fitness y de transformación». No son médicos ni nutricionistas: nunca
  se les llama así, y nada se promete como «garantizado».
- Se dice **«tu coach»** cuando puede ser cualquiera de los dos: «Chequeo directo con tu coach», nunca «con Marcos».

## «Restaurar compras» y «Restaurar respaldo»

- **Restaurar compras** (Versión completa, Premium): le pide a la tienda las compras de tu cuenta de Apple o Google. Recupera
  herramientas, retos y planes. No toca el diario.
- **Restaurar respaldo del dispositivo** (Ajustes; a veces llamado «restaurar copia»): carga un archivo de respaldo que guardaste tú. Recupera
  el diario, el perfil y las rutinas. No recupera compras ni fotos de progreso.

## Términos prohibidos

| No decir | Decir | Por qué |
|---|---|---|
| Chequeo directo con Marcos | Chequeo directo con tu coach | Es falso para los clientes de Génesis. |
| Plan aumento de glúteos | Plan Glúteos | Es el nombre del producto. |
| meses de Coach | (nada) | Producto retirado. Solo se nombra a quien ya los tiene (`coach.codeActive`). |
