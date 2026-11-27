# G3 V3 · Récords, comparación y medidas

Seis referencias candidatas en claro y oscuro a 390 × 844 @2x. Fuente editable [HTML](records-compare-measures-v3.html) y [CSS](records-compare-measures-v3.css), [20 controles 390/320](SHA256SUMS-G3-V3.txt), [exportador](render-records-compare-measures-v3.py) y [triple QA](TRIPLE-QA-G3-V3-27.md). Corrigen las tres piezas REVISAR de G3 V1 en `AUDITORIA-CLAUDE-LOTE-A-27.md`; no reexportan Rutina ni Tu mes, que Claude clasificó PASS como candidatos.

| Vista | Claro | Oscuro | Ruta |
| --- | --- | --- | --- |
| Mis récords | [390 claro](renders-records-compare-measures-v3/g3-v3-records-light-390.png) | [390 oscuro](renders-records-compare-measures-v3/g3-v3-records-dark-390.png) | `/records` |
| Comparar récords | [390 claro](renders-records-compare-measures-v3/g3-v3-compare-light-390.png) | [390 oscuro](renders-records-compare-measures-v3/g3-v3-compare-dark-390.png) | `/records-compare` |
| Mis medidas | [390 claro](renders-records-compare-measures-v3/g3-v3-measurements-light-390.png) | [390 oscuro](renders-records-compare-measures-v3/g3-v3-measurements-dark-390.png) | `/measurements`, accesible desde Progreso solo en modo Avanzado |

## Correcciones por hallazgo

- **Récords:** la tarjeta grande ficticia con trofeo se sustituyó por una tarjeta por ejercicio, como en la app. Muestra mejor peso, más repeticiones y 1RM estimado, cada uno con fecha; la zona de Sentadilla con barra se rotula **Piernas**, conforme al catálogo. Los enlaces «Comparar sesiones» y «Mis rutinas» son separados; el destino se titula «Comparar récords», tal como en el código. El cálculo de ejemplo es coherente: 60 kg × 8 repeticiones da 1RM de 76 kg con Epley. No se muestra «peso —» ni un texto de estado vacío dentro de una marca registrada.
- **Comparar:** cada métrica tiene «Última sesión», «Sesión anterior» y diferencia escrita. Datos ficticios coherentes: sesión actual 60×8 + 40×12 = 20 repeticiones y 960 kg de volumen; anterior 55×8 + 40×10 = 18 repeticiones y 840 kg. Diferencias: +5 kg de mejor peso, +2 repeticiones y +120 kg de volumen. Dos controles extra de 320 muestran completos los pares de repeticiones/volumen. Mejor tiempo queda «Sin registro» en ambas y sin diferencia. El estado vacío total no comparte pantalla con la comparación; ya se diseñó aparte en G3 V2.
- **Medidas:** la silueta que parecía camiseta se sustituyó por una cinta métrica vectorial. La pantalla indica Avanzado, seis campos editables, Guardar deshabilitado sin datos y el aviso de almacenamiento del código. No promete diagnóstico ni una cifra de grasa corporal con datos insuficientes. El icono es simbólico y plano para lectura; no se presenta como anatomía 3D.

Los ejemplos usan Source Serif 4, IBM Plex Sans, bosque/crema/terracota, controles desde 16 px y cabecera de pila «‹ Atrás · COME FELIZ». Las fechas y cifras son ficticias y se rotulan. Los controles del HTML no están conectados a la app. Pendientes: aprobación de Marcos, auditoría de Claude sobre las rutas/datos y prueba nativa 320/390, idioma inglés, texto ampliado y Atrás. Cero créditos, sin fotos, vídeos o código de app nuevos.
