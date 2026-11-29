---
name: equipo
description: Reparte una tarea de Come Feliz entre los ayudantes baratos (explorador → constructor → revisor), con el mensajero para ChatGPT y la PC, el integrador de imágenes y el QA visual. Úsalo cuando Marcos pida una tarea de código, de imágenes o de pruebas, o escriba /equipo.
---

# Equipo de Come Feliz

El Cerebro (Opus) diseña, reparte, revisa, une y sube. Los ayudantes de `.claude/agents/` hacen el trabajo:

| Paso | Ayudante | Modelo | Para qué |
|---|---|---|---|
| 0 | **pensador** | opus | El número 1: idea, planea, delega y revisa. |
| 0b | **asesor** | fable | Cuestiona el plan **al iniciar** un proyecto y **decide qué se audita** al terminarlo. Solo aconseja. |
| 1 | explorador | haiku | Encontrar dónde está algo y resumirlo. Solo lee. |
| 2 | constructor | sonnet | Programar el cambio y pasar `tsc`, `eslint` y `jest`. |
| 3 | revisor | sonnet | Revisar el cambio antes de subirlo. Solo reporta. |
| — | obrero | haiku | Datos o traducciones con molde y validador. |
| — | integrador-imagenes | sonnet | Instalar un lote de imágenes aprobado. |
| — | qa-visual | sonnet | Capturas y revisión visual en web. |
| — | mensajero | haiku | Pedidos a ChatGPT (sala) y a la PC (encargos), con acuse. |

## Mensaje tipo
> Pensador: arma el plan y consúltalo con el **asesor** antes de empezar. Luego: Usa el **explorador** para encontrar <X>. Luego el **constructor** para cambiar <Y> y pasar las pruebas. Luego el **revisor**. Si hay que pedir algo a ChatGPT o a la PC, usa el **mensajero** y confírmame cuando acusen recibo.

## Reglas de reparto
- **Separar el trabajo:** cada constructor trabaja en su propia copia (`git worktree`). Nunca pongas dos ayudantes en los mismos archivos.
- **Antes de subir:** el Cerebro lee el diff, une con `--no-ff`, corre las pruebas de la app, del servidor y de coach-app, y sube.
- **Sin orden expresa de Marcos:** nada de publicar, desplegar, cobrar ni borrar datos.
- **Con Marcos:** solo se le escribe cuando algo está terminado o necesita su decisión. Lo visual, con captura.
