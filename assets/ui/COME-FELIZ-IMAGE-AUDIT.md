# Ficha reusable para cada imagen de Come Feliz

Esta ficha detalla la puerta de calidad de `assets/AGENTS.md`. El revisor abre **cada original y cada exportación**, no decide por nombre de archivo ni por apariencia de miniatura. Lee también, si están en la rama, `docs/ESTANDAR_CALIDAD_VISUAL.md`, `docs/CONTROL_CALIDAD_3D_VIDEO.md` y la referencia aprobada del área.

## Lista de rechazo

| Familia | Rechazar si aparece |
| --- | --- |
| Personas y ejercicio | Mano, dedo, brazo, pierna, cara o articulación deformes; pose biomecánicamente imposible; equipo que atraviesa el cuerpo; atleta fuera de encuadre; músculo objetivo oculto; cuerpo de videojuego o piel encerada. Las personas deben estar en forma sin anatomía exagerada. |
| Músculo 3D y atlas | Fibras repetidas o falsas, mapa anatómico ambiguo, short o silueta incorrectos, selección que tapa el músculo, falta de correspondencia con ID y ruta del catálogo. Nunca presentar una imagen 2D como nuevo modelo animable. |
| Comida, agua y suplementos | Plástico brillante, comida encerada, granos o fibras duplicados, refracción imposible, gotas excesivas, ingredientes irreconocibles, paquetes, marcas o dosis inventadas. Mantener materiales, luz y profundidad de la referencia aprobada. |
| Interfaz e iconos | Texto borroso, faltas de español, tamaño funcional menor de 16 px, controles menores de 48 px, contraste pobre, recorte a 320 px, icono ilegible a 24 px, foto que tapa información. La UI debe ser vector/código; el raster es solo arte independiente. |
| Video | Cualquier deformación o cambio de identidad en inicio, 25 %, 50 %, 75 % o final; articulación invertida; objeto que cambia forma; movimiento distinto al ejercicio. Un fallo rechaza el clip. No generar otro video igual para «probar suerte». |

## Cuatro pasadas de verificación

1. **Identidad y procedencia:** ID, nombre, hash del original, licencia/permiso cuando aplique, dimensiones, relación con la referencia, estado de aprobación, duplicados en Git y coste real.
2. **Detalle a tamaño completo:** composición completa, manos y cara, músculo y postura, texturas de piel/tela/comida/vidrio, reflejos discretos, sombra de contacto y ausencia de halos/marca de agua.
3. **Producto móvil:** exportar o abrir a 390 × 844 y 320 × 700, claro y oscuro. Revisar tipografía, todos los acentos, cifras, botones y recorte. Comprobar permisos, estados vacío/error/carga y movimiento reducido **cuando esa pantalla los incluya**. Comparar con el flujo de código; anotar cuando una vista sea propuesta y no paridad.
4. **Auditor externo:** un agente distinto del diseñador inspecciona individualmente todos los archivos con modelo de menor coste. Tras corrección, vuelve a mirar el archivo final. No heredar el `PASS` de una versión anterior.

## Triple chequeo

Las cuatro pasadas anteriores son áreas de inspección, no tres revisores. Registrar un pase del autor técnico, uno de un revisor editorial independiente y otro de un revisor de producto distinto, todos sobre el SHA-256 final. El tercer pase confirma también que el contenido de 390 px no desaparece a 320 px: si necesita desplazamiento, verificarlo. Documentar `NO VERIFICADO` cuando falte un pase; tras modificar el archivo, repetir los pases afectados. Un PNG no verifica animación, foco real, reproducción ni teléfono.

## Salida breve del auditor

`ID/ruta · PASS | REVISAR | RECHAZAR · defecto o razón concreta · evidencia (archivo/captura/medida) · probado: archivo/web/app/teléfono · coste confirmado o no confirmado`.

El diseñador entrega a Marcos grupos de 5 a 10 imágenes directas en el chat y deja una matriz con `candidato / aprobado por Marcos / disponible para Claude / integrado por Claude / probado en teléfono`. No convertir aprobación de un grupo en aprobación de otro. Evitar regenerar originales válidos; conservar los rechazos fuera de producción.
