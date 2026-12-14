# W2 · Mensajes de WhatsApp para marcosfeliz.com

Documento editorial para revisión. **No habilita enlaces, envíos ni automatizaciones.** El número de coaching `+1 (829) 610-1655` permanece **por confirmar** y la línea de retos permanece **[pendiente]**. Antes de implementar, Marcos debe confirmar ambos destinos.

## Reglas

- El usuario siempre revisa el mensaje antes de abrir WhatsApp.
- Ningún mensaje incluye precios salvo que Marcos ordene incorporarlos después de confirmar la publicación.
- No se atribuyen resultados, credenciales ni condiciones al usuario.
- Las variables entre corchetes se sustituyen solo con datos elegidos o escritos por la persona.
- Si el destino sigue pendiente, el botón permanece deshabilitado y muestra el aviso correspondiente.

## Destinos

| Uso | Destino visible | Estado |
|---|---|---|
| Coaching, glúteos, rutina, alimentación y consulta general | +1 (829) 610-1655 | Por confirmar |
| Reto de 28 días | [pendiente] | Por confirmar |

## Once variantes por plan y duración

| Clave | Plan y duración | Mensaje ES | Message EN | Destino |
|---|---|---|---|---|
| WA.01.COACH.4 | Plan con coach · 4 semanas | Hola, Marcos. Me interesa el plan con coach de 4 semanas. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the 4-week coaching plan. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.02.COACH.8 | Plan con coach · 8 semanas | Hola, Marcos. Me interesa el plan con coach de 8 semanas. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the 8-week coaching plan. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.03.COACH.12 | Plan con coach · 12 semanas | Hola, Marcos. Me interesa el plan con coach de 12 semanas. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the 12-week coaching plan. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.04.GLUTEOS.4 | Plan glúteos · 4 semanas | Hola, Marcos. Me interesa el plan glúteos de 4 semanas. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the 4-week glutes plan. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.05.GLUTEOS.8 | Plan glúteos · 8 semanas | Hola, Marcos. Me interesa el plan glúteos de 8 semanas. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the 8-week glutes plan. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.06.GLUTEOS.12 | Plan glúteos · 12 semanas | Hola, Marcos. Me interesa el plan glúteos de 12 semanas. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the 12-week glutes plan. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.07.RETO.DEFINICION | Reto de 28 días · definición | Hola. Me interesa el reto de 28 días, modalidad definición. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi. I am interested in the 28-day challenge, definition option. I would like to learn how it works and confirm the next steps. | Retos, pendiente |
| WA.08.RETO.AUMENTO | Reto de 28 días · aumento | Hola. Me interesa el reto de 28 días, modalidad aumento. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi. I am interested in the 28-day challenge, growth option. I would like to learn how it works and confirm the next steps. | Retos, pendiente |
| WA.09.RUTINA | Solo rutina | Hola, Marcos. Me interesa la opción de solo rutina. Quiero conocer qué información necesitas y confirmar los próximos pasos. | Hi, Marcos. I am interested in the training-only option. I would like to know what information you need and confirm the next steps. | Coaching, por confirmar |
| WA.10.ALIMENTACION | Orientación de alimentación | Hola, Marcos. Me interesa la opción de orientación de alimentación. Quiero conocer cómo funciona y confirmar los próximos pasos. | Hi, Marcos. I am interested in the food-guidance option. I would like to learn how it works and confirm the next steps. | Coaching, por confirmar |
| WA.11.ELEGIR | Ayuda para elegir plan | Hola, Marcos. Quiero empezar, pero necesito orientación para elegir el plan adecuado. ¿Podemos revisar las opciones? | Hi, Marcos. I want to get started, but I need guidance choosing the right plan. Can we review the options? | Coaching, por confirmar |

## Mensaje generado por el formulario

### Español

```text
Hola, Marcos. Soy [nombre].
Mi objetivo es: [objetivo].
Me interesa: [plan].
Confirmo que tengo 18 años o más.
Quiero conocer cómo funciona y revisar los próximos pasos.
```

### English

```text
Hi, Marcos. My name is [name].
My goal is: [goal].
I am interested in: [plan].
I confirm that I am 18 or older.
I would like to learn how it works and review the next steps.
```

## Estados de interfaz

| Clave | Texto ES | Text EN |
|---|---|---|
| WA.STATUS.REVIEW | Revisa el mensaje antes de continuar. | Review the message before continuing. |
| WA.STATUS.COACHING.PENDING | El número de coaching está pendiente de confirmación. | The coaching number is pending confirmation. |
| WA.STATUS.CHALLENGE.PENDING | La línea de retos está pendiente de confirmación. | The challenge line is pending confirmation. |
| WA.STATUS.DISABLED | El envío permanecerá deshabilitado hasta confirmar el contacto. | Sending will remain disabled until the contact is confirmed. |
| WA.STATUS.COPY | Copiar mensaje | Copy message |
| WA.STATUS.COPIED | Mensaje copiado | Message copied |
| WA.STATUS.ERROR | No pudimos preparar el mensaje. Revisa los datos e inténtalo de nuevo. | We could not prepare the message. Check the details and try again. |

## Lista de comprobación previa a implementación

- [ ] Marcos confirma el número de coaching.
- [ ] Marcos confirma la línea de retos.
- [ ] Marcos valida “Orientación de alimentación” como nombre final.
- [ ] Se verifica que cada selector use la variante correspondiente.
- [ ] Se prueba codificación de caracteres y saltos de línea sin realizar envíos.
- [ ] Se confirma que el usuario puede revisar, copiar o cancelar antes de abrir otra aplicación.
