# Recordatorios V6 · contrato de estados antes del render

Fuente cotejada: rama de Claude `a4d2c4c`, `src/app/reminders.tsx`, `src/lib/notifications.ts`, `src/lib/reminderPlan.ts`, `src/store/app.ts` y `src/i18n/es.ts`/`en.ts`. El acceso desde Ajustes abre `/reminders`, pantalla apilada con Atrás y **sin barra de pestañas**. Esta ficha persiste aun si se interrumpe la PC; no es prueba de permiso ni diseño aprobado.

| Estado | Condición de código | Tarjeta y acción reales |
| --- | --- | --- |
| Web | `notificationAccess() === 'unavailable'`; en web siempre retorna así | `access.webTitle/webText`; no activar ni abrir ajustes. Preferencias de horario se pueden guardar, pero un aviso no suena en web. |
| Nativo desactivado | `access === 'undetermined'` | `access.offTitle/offText`; botón `access.activate`, que pide permiso solo si el usuario lo pulsa. |
| Nativo bloqueado | `access === 'blocked'` | `access.blockedTitle/blockedText`; botón `access.openSettings` que abre ajustes del teléfono. |
| Nativo concedido | `access === 'granted'` | `access.grantedTitle`; texto depende de `anyOn`, `planned.count`: `noneOn`, `planned_one/planned_other` o `nothingPlanned`. No presentar cuenta programada sin fixture confirmado. |

`DEFAULT_REMINDERS`: desayuno 08:00, almuerzo 12:30, cena 19:00, agua cada 2 h de 10:00 a 20:00, descanso 22:00–07:00; todos los interruptores apagados y siete días seleccionados. La vista con un día desmarcado representa un cambio guardado del usuario, no el valor por defecto. El código impide desmarcar el último día. `status.web` y `status.noPermission` aparecen **solo en filas encendidas**. Con permiso concedido y una fila encendida, usar `nothingPlanned` si no hay `planned.count > 0`; así no se inventa un aviso programado. La barra inferior no aparece. Las traducciones deben comprobarse en ES y EN por clave, no por paráfrasis.

Pendientes de la auditoría V5: web, bloqueado, concedido, diferencia visible entre día seleccionado y no seleccionado, retirar añadido tras `offText`; conservar V5 original intacto. Sin activar permisos/notificaciones, sin código de app ni gasto.

## Ajuste editorial de V6

`reminders.daysAll` y `reminders.daysSome` en la app dicen que los avisos «suenan» aun si están en web, bloqueados o todos los interruptores están apagados. La maqueta candidata propone texto neutral ES/EN sobre **días seleccionados**, sin prometer entrega. Esta es la única divergencia deliberada de las cadenas de Recordatorios cotejadas: Claude debe decidir si aplica ese cambio de copy al integrar, después de la aprobación de Marcos. El resto de las tarjetas de acceso, avisos por fila y CTA conserva el texto de `a4d2c4c`, incluidos los apóstrofos tipográficos en inglés y los espacios indivisibles del rango de Agua.
