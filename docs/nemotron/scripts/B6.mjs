#!/usr/bin/env node
// B6: Ortografía del español en locales/es* - candidatos sin tilde

import { execSync } from 'child_process';
import fs from 'fs';

// Palabras comunes en español que DEBEN llevar tilde pero a menudo se escriben sin ella
const wordsWithTilde = [
  { wrong: 'accion', correct: 'acción' },
  { wrong: 'sesion', correct: 'sesión' },
  { wrong: 'rutina', correct: 'rutina' }, // rutina no lleva tilde
  { wrong: 'configuracion', correct: 'configuración' },
  { wrong: 'informacion', correct: 'información' },
  { wrong: 'opcion', correct: 'opción' },
  { wrong: 'terminos', correct: 'términos' },
  { wrong: 'condiciones', correct: 'condiciones' }, // condiciones no lleva tilde
  { wrong: 'politica', correct: 'política' },
  { wrong: 'privacidad', correct: 'privacidad' },
  { wrong: 'cancelacion', correct: 'cancelación' },
  { wrong: 'confirmacion', correct: 'confirmación' },
  { wrong: 'notificacion', correct: 'notificación' },
  { wrong: 'recomendacion', correct: 'recomendación' },
  { wrong: 'excepcion', correct: 'excepción' },
  { wrong: 'instruccion', correct: 'instrucción' },
  { wrong: 'descripcion', correct: 'descripción' },
  { wrong: 'indicacion', correct: 'indicación' },
  { wrong: 'observacion', correct: 'observación' },
  { wrong: 'preparacion', correct: 'preparación' },
  { wrong: 'presentacion', correct: 'presentación' },
  { wrong: 'publicacion', correct: 'publicación' },
  { wrong: 'revision', correct: 'revisión' },
  { wrong: 'solucion', correct: 'solución' },
  { wrong: 'version', correct: 'versión' },
  { wrong: 'conexion', correct: 'conexión' },
  { wrong: 'desconexion', correct: 'desconexión' },
  { wrong: 'suscripcion', correct: 'suscripción' },
  { wrong: 'inscripcion', correct: 'inscripción' },
  { wrong: 'verificacion', correct: 'verificación' },
  { wrong: 'validacion', correct: 'validación' },
  { wrong: 'autenticacion', correct: 'autenticación' },
  { wrong: 'autorizacion', correct: 'autorización' },
  { wrong: 'navegacion', correct: 'navegación' },
  { wrong: 'visualizacion', correct: 'visualización' },
  { wrong: 'organizacion', correct: 'organización' },
  { wrong: 'planificacion', correct: 'planificación' },
  { wrong: 'programacion', correct: 'programación' },
  { wrong: 'evaluacion', correct: 'evaluación' },
  { wrong: 'calificacion', correct: 'calificación' },
  { wrong: 'certificacion', correct: 'certificación' },
  { wrong: 'habilitacion', correct: 'habilitación' },
  { wrong: 'deshabilitacion', correct: 'deshabilitación' },
  { wrong: 'actualizacion', correct: 'actualización' },
  { wrong: 'instalacion', correct: 'instalación' },
  { wrong: 'desinstalacion', correct: 'desinstalación' },
  { wrong: 'configuracion', correct: 'configuración' },
  { wrong: 'personalizacion', correct: 'personalización' },
  { wrong: 'sincronizacion', correct: 'sincronización' },
  { wrong: 'optimizacion', correct: 'optimización' },
  { wrong: 'importacion', correct: 'importación' },
  { wrong: 'exportacion', correct: 'exportación' },
  { wrong: 'migracion', correct: 'migración' },
  { wrong: 'integracion', correct: 'integración' },
  { wrong: 'implementacion', correct: 'implementación' },
  { wrong: 'documentacion', correct: 'documentación' },
  { wrong: 'explicacion', correct: 'explicación' },
  { wrong: 'demostracion', correct: 'demostración' },
  { wrong: 'investigacion', correct: 'investigación' },
  { wrong: 'analisis', correct: 'análisis' },
  { wrong: 'diagnostico', correct: 'diagnóstico' },
  { wrong: 'pronostico', correct: 'pronóstico' },
  { wrong: 'tratamiento', correct: 'tratamiento' },
  { wrong: 'medicamento', correct: 'medicamento' },
  { wrong: 'receta', correct: 'receta' },
  { wrong: 'prescripcion', correct: 'prescripción' },
  { wrong: 'indicacion', correct: 'indicación' },
  { wrong: 'contraindicacion', correct: 'contraindicación' },
  { wrong: 'efecto', correct: 'efecto' },
  { wrong: 'secundario', correct: 'secundario' },
  { wrong: 'advertencia', correct: 'advertencia' },
  { wrong: 'precaucion', correct: 'precaución' },
  { wrong: 'alergia', correct: 'alergia' },
  { wrong: 'intolerancia', correct: 'intolerancia' },
  { wrong: 'reaccion', correct: 'reacción' },
  { wrong: 'efecto', correct: 'efecto' },
  { wrong: 'adverso', correct: 'adverso' },
  { wrong: 'colateral', correct: 'colateral' },
  { wrong: 'supervision', correct: 'supervisión' },
  { wrong: 'control', correct: 'control' },
  { wrong: 'seguimiento', correct: 'seguimiento' },
  { wrong: 'monitoreo', correct: 'monitoreo' },
  { wrong: 'registro', correct: 'registro' },
  { wrong: 'historial', correct: 'historial' },
  { wrong: 'evolucion', correct: 'evolución' },
  { wrong: 'progreso', correct: 'progreso' },
  { wrong: 'mejora', correct: 'mejora' },
  { wrong: 'empeoramiento', correct: 'empeoramiento' },
  { wrong: 'recaida', correct: 'recáida' },
  { wrong: 'remision', correct: 'remisión' },
  { wrong: 'curacion', correct: 'curación' },
  { wrong: 'sanacion', correct: 'sanación' },
  { wrong: 'rehabilitacion', correct: 'rehabilitación' },
  { wrong: 'fisioterapia', correct: 'fisioterapia' },
  { wrong: 'ejercicio', correct: 'ejercicio' },
  { wrong: 'entrenamiento', correct: 'entrenamiento' },
  { wrong: 'estiramiento', correct: 'estiramiento' },
  { wrong: 'calentamiento', correct: 'calentamiento' },
  { wrong: 'enfriamiento', correct: 'enfriamiento' },
  { wrong: 'respiracion', correct: 'respiración' },
  { wrong: 'relajacion', correct: 'relajación' },
  { wrong: 'meditacion', correct: 'meditación' },
  { wrong: 'mindfulness', correct: 'mindfulness' },
  { wrong: 'bienestar', correct: 'bienestar' },
  { wrong: 'salud', correct: 'salud' },
  { wrong: 'enfermedad', correct: 'enfermedad' },
  { wrong: 'prevencion', correct: 'prevención' },
  { wrong: 'deteccion', correct: 'detección' },
  { wrong: 'diagnostico', correct: 'diagnóstico' },
  { wrong: 'tratamiento', correct: 'tratamiento' },
  { wrong: 'terapia', correct: 'terapia' },
  { wrong: 'cuidado', correct: 'cuidado' },
  { wrong: 'atencion', correct: 'atención' },
  { wrong: 'asistencia', correct: 'asistencia' },
  { wrong: 'apoyo', correct: 'apoyo' },
  { wrong: 'orientacion', correct: 'orientación' },
  { wrong: 'consejo', correct: 'consejo' },
  { wrong: 'recomendacion', correct: 'recomendación' },
  { wrong: 'sugerencia', correct: 'sugerencia' },
  { wrong: 'opinion', correct: 'opinión' },
  { wrong: 'consulta', correct: 'consulta' },
  { wrong: 'cita', correct: 'cita' },
  { wrong: 'turno', correct: 'turno' },
  { wrong: 'espera', correct: 'espera' },
  { wrong: 'tiempo', correct: 'tiempo' },
  { wrong: 'duracion', correct: 'duración' },
  { wrong: 'frecuencia', correct: 'frecuencia' },
  { wrong: 'periodicidad', correct: 'periodicidad' },
  { wrong: 'regularidad', correct: 'regularidad' },
  { wrong: 'constancia', correct: 'constancia' },
  { wrong: 'disciplina', correct: 'disciplina' },
  { wrong: 'motivacion', correct: 'motivación' },
  { wrong: 'objetivo', correct: 'objetivo' },
  { wrong: 'meta', correct: 'meta' },
  { wrong: 'logro', correct: 'logro' },
  { wrong: 'progreso', correct: 'progreso' },
  { wrong: 'avance', correct: 'avance' },
  { wrong: 'resultado', correct: 'resultado' },
  { wrong: 'exito', correct: 'éxito' },
  { wrong: 'fracaso', correct: 'fracaso' },
  { wrong: 'fallo', correct: 'fallo' },
  { wrong: 'error', correct: 'error' },
  { wrong: 'problema', correct: 'problema' },
  { wrong: 'solucion', correct: 'solución' },
  { wrong: 'resolucion', correct: 'resolución' },
  { wrong: 'mejora', correct: 'mejora' },
  { wrong: 'optimizacion', correct: 'optimización' },
  { wrong: 'perfeccion', correct: 'perfección' },
  { wrong: 'excelencia', correct: 'excelencia' },
  { wrong: 'calidad', correct: 'calidad' },
  { wrong: 'eficiencia', correct: 'eficiencia' },
  { wrong: 'eficacia', correct: 'eficacia' },
  { wrong: 'productividad', correct: 'productividad' },
  { wrong: 'rendimiento', correct: 'rendimiento' },
];

// Directorios de locales en español
const localeFiles = [
  'src/i18n/es.ts',
];

const allResults = [];

for (const file of localeFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      // Solo buscar en strings (entre comillas)
      const stringMatches = line.match(/['"`]([^'"`]+)['"`]/g);
      if (!stringMatches) continue;
      
      for (const str of stringMatches) {
        const content = str.slice(1, -1).toLowerCase();
        if (content.length < 4) continue;
        
        for (const { wrong, correct } of wordsWithTilde) {
          if (content.includes(wrong)) {
            // Verificar que no sea parte de una palabra más larga
            const idx = content.indexOf(wrong);
            const beforeOk = idx === 0 || !/[a-záéíóúüñ]/.test(content[idx - 1]);
            const afterIdx = idx + wrong.length;
            const afterOk = afterIdx >= content.length || !/[a-záéíóúüñ]/.test(content[afterIdx]);
            
            if (beforeOk && afterOk) {
              allResults.push({
                archivo: file,
                linea: 0, // Se calculará después
                incorrecto: wrong,
                correcto: correct,
                contexto: line.trim().substring(0, 200)
              });
            }
          }
        }
      }
    }
  } catch {}
}

// Buscar número de línea para cada resultado
for (const result of allResults) {
  try {
    const content = fs.readFileSync(result.archivo, 'utf-8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(result.incorrecto.toLowerCase())) {
        result.linea = i + 1;
        result.contexto = lines[i].trim().substring(0, 200);
        break;
      }
    }
  } catch {}
}

// Escribir CSV con escape correcto
const csvRows = ['"archivo","linea","incorrecto","correcto","contexto"'];
for (const r of allResults) {
  const escapedContexto = r.contexto.replace(/"/g, '""');
  csvRows.push(`"${r.archivo}",${r.linea},"${r.incorrecto}","${r.correcto}","${escapedContexto}"`);
}
const csv = csvRows.join('\n');
fs.writeFileSync('docs/nemotron/B6-ORTOGRAFIA.csv', csv);
console.log(`B6: ${allResults.length} candidatos sin tilde`);