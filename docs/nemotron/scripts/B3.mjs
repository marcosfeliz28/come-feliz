#!/usr/bin/env node
// B3: Textos en español escrito directo en src/**/*.tsx fuera de locales/

import { execSync } from 'child_process';
import fs from 'fs';

// Palabras comunes en español para detectar texto hardcodeado
const spanishWords = [
  'el ', 'la ', 'los ', 'las ', 'un ', 'una ', 'unos ', 'unas ',
  'y ', 'o ', 'pero ', 'porque ', 'que ', 'de ', 'del ', 'en ',
  'con ', 'sin ', 'para ', 'por ', 'sobre ', 'entre ', 'hasta ',
  'desde ', 'hacia ', 'durante ', 'mediante ', 'según ', 'tras ',
  'es ', 'son ', 'está ', 'están ', 'era ', 'eran ', 'fue ', 'fueron ',
  'tiene ', 'tienen ', 'hay ', 'hubo ', 'había ', 'habrá ',
  'hace ', 'hacen ', 'hizo ', 'hicieron ', 'puede ', 'pueden ',
  'debe ', 'deben ', 'quiere ', 'quieren ', 'sabe ', 'saben ',
  've ', 'ven ', 'vio ', 'vieron ', 'da ', 'dan ', 'dio ', 'dieron ',
  'dice ', 'dicen ', 'dijo ', 'dijeron ', 'va ', 'van ', 'fue ', 'fueron ',
  'viene ', 'vienen ', 'vino ', 'vinieron ', 'quiere ', 'quieren ',
  'busca ', 'buscan ', 'buscó ', 'buscaron ', 'encuentra ', 'encuentran ',
  'encontró ', 'encontraron ', 'necesita ', 'necesitan ', 'necesitó ',
  'necesitaron ', 'usa ', 'usan ', 'usó ', 'usaron ', 'cambia ', 'cambian ',
  'cambió ', 'cambiaron ', 'guarda ', 'guardan ', 'guardó ', 'guardaron ',
  'borra ', 'borran ', 'borró ', 'borraron ', 'elimina ', 'eliminan ',
  'eliminó ', 'eliminaron ', 'agrega ', 'agregan ', 'agregó ', 'agregaron ',
  'añade ', 'añaden ', 'añadió ', 'añadieron ', 'crea ', 'crean ',
  'creó ', 'crearon ', 'edita ', 'editan ', 'editó ', 'editaron ',
  'modifica ', 'modifican ', 'modificó ', 'modificaron ', 'actualiza ',
  'actualizan ', 'actualizó ', 'actualizaron ', 'configura ', 'configuran ',
  'configuró ', 'configuraron ', 'selecciona ', 'seleccionan ', 'seleccionó ',
  'seleccionaron ', 'elige ', 'eligen ', 'eligió ', 'eligieron ',
  'confirma ', 'confirman ', 'confirmó ', 'confirmaron ', 'cancela ',
  'cancelan ', 'canceló ', 'cancelaron ', 'acepta ', 'aceptan ',
  'aceptó ', 'aceptaron ', 'rechaza ', 'rechazan ', 'rechazó ', 'rechazaron ',
  'guarda', 'guardar', 'borrar', 'eliminar', 'agregar', 'añadir', 'crear',
  'editar', 'modificar', 'actualizar', 'configurar', 'seleccionar',
  'elegir', 'confirmar', 'cancelar', 'aceptar', 'rechazar',
  'sí', 'no', 'ok', 'cancelar', 'aceptar', 'reintentar', 'reintente',
  'error', 'advertencia', 'información', 'éxito', 'fallo', 'correcto',
  'incorrecto', 'válido', 'inválido', 'requerido', 'opcional',
  'nombre', 'apellido', 'email', 'correo', 'contraseña', 'password',
  'usuario', 'cuenta', 'perfil', 'ajustes', 'configuración', 'ayuda',
  'soporte', 'contacto', 'política', 'privacidad', 'términos', 'condiciones',
  'guardado', 'guardada', 'guardados', 'guardadas', 'cambios', 'cambio',
  'realizado', 'realizada', 'realizados', 'realizadas', 'completado',
  'completada', 'completados', 'completadas', 'listo', 'lista',
  'cargando', 'procesando', 'esperando', 'esperar', 'por favor',
  'gracias', 'bienvenido', 'bienvenida', 'hola', 'adiós', 'salir',
  'entrar', 'iniciar', 'cerrar', 'sesión', 'registro', 'registrar',
  'olvidé', 'olvidar', 'contraseña', 'recuperar', 'enviar', 'enviado',
  'recibido', 'recibir', 'ver', 'ver todo', 'más', 'menos', 'otro',
  'otros', 'otra', 'otras', 'mismo', 'misma', 'mismos', 'mismas',
  'nuevo', 'nueva', 'nuevos', 'nuevas', 'viejo', 'vieja', 'viejos', 'viejas',
  'primero', 'primera', 'último', 'última', 'siguiente', 'anterior',
  'ahora', 'hoy', 'mañana', 'ayer', 'semana', 'mes', 'año', 'fecha',
  'hora', 'minuto', 'segundo', 'tiempo', 'duración', 'frecuencia',
  'diario', 'semanal', 'mensual', 'anual', 'siempre', 'nunca', 'a veces',
  'often', 'rarely', 'sometimes', 'usually', 'always', 'never',
  'calorías', 'calorias', 'proteína', 'proteina', 'carbohidratos',
  'grasas', 'fibra', 'azúcar', 'azucar', 'sodio', 'potasio', 'hierro',
  'vitamina', 'mineral', 'nutriente', 'alimento', 'comida', 'plato',
  'receta', 'ingrediente', 'porción', 'porcion', 'gramos', 'mililitros',
  'taza', 'cuchara', 'cucharada', 'cucharadita', 'unidad', 'unidades',
  'pieza', 'piezas', 'rebanada', 'rebanadas', 'trozos', 'trozo',
  'pequeño', 'pequeña', 'mediano', 'mediana', 'grande', 'extra',
  'ligero', 'ligera', 'moderado', 'moderada', 'intenso', 'intensa',
  'fácil', 'facil', 'difícil', 'dificil', 'simple', 'complejo',
  'rápido', 'rapido', 'lento', 'corto', 'larga', 'largo',
  'inicio', 'fin', 'principio', 'final', 'medio', 'centro', 'arriba',
  'abajo', 'izquierda', 'derecha', 'adelante', 'atrás', 'detrás',
  'cerca', 'lejos', 'aquí', 'allí', 'allá', 'acá', 'donde', 'dónde',
  'cuando', 'cuándo', 'cómo', 'como', 'por qué', 'porque', 'qué', 'que',
  'quién', 'quien', 'cual', 'cuál', 'cuanto', 'cuánto', 'cuántos',
  'mucho', 'mucha', 'muchos', 'muchas', 'poco', 'poca', 'pocos', 'pocas',
  'bastante', 'demasiado', 'demasiada', 'suficiente', 'insuficiente',
  'todo', 'toda', 'todos', 'todas', 'ninguno', 'ninguna', 'ningunos', 'ningunas',
  'algo', 'nada', 'alguien', 'nadie', 'algún', 'alguna', 'algunos', 'algunas',
  'este', 'esta', 'estos', 'estas', 'ese', 'esa', 'esos', 'esas',
  'aquel', 'aquella', 'aquellos', 'aquellas', 'mío', 'mía', 'míos', 'mías',
  'tuyo', 'tuya', 'tuyos', 'tuyas', 'suyo', 'suya', 'suyos', 'suyas',
  'nuestro', 'nuestra', 'nuestros', 'nuestras', 'vuestro', 'vuestra',
  'vuestros', 'vuestras', 'cuyo', 'cuya', 'cuyos', 'cuyas'
];

// Función para detectar si una línea contiene texto en español hardcodeado
function hasSpanishText(line) {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
    return false;
  }
  if (trimmed.startsWith('import ') || trimmed.startsWith('export ')) {
    return false;
  }
  if (trimmed.includes("t('") || trimmed.includes('t("') || trimmed.includes("i18n.t(")) {
    return false;
  }
  
  const stringMatches = line.match(/['"`]([^'"`]+)['"`]/g);
  if (!stringMatches) return false;
  
  for (const str of stringMatches) {
    const content = str.slice(1, -1).toLowerCase();
    if (content.length < 3) continue;
    if (/^[a-z_$][a-z0-9_$]*$/i.test(content)) continue;
    if (/^[.#]?[a-z-]+$/i.test(content)) continue;
    if (/^https?:\/\//.test(content)) continue;
    if (/^[0-9+\-*/%=<>!&|^&]+$/.test(content)) continue;
    
    for (const word of spanishWords) {
      if (content.includes(word.toLowerCase())) {
        const before = content.indexOf(word.toLowerCase());
        if (before > 0 && /[a-zA-Z]/.test(content[before - 1])) continue;
        const after = before + word.length;
        if (after < content.length && /[a-zA-Z]/.test(content[after])) continue;
        return true;
      }
    }
  }
  
  return false;
}

// Obtener todos los archivos .tsx de src/ (excluyendo __tests__ y locales)
const allSrcFiles = execSync('git ls-files "src/**/*.tsx"', { encoding: 'utf-8' })
  .trim().split('\n')
  .filter(f => f && !f.includes('__tests__') && !f.includes('/locales/') && !f.endsWith('.d.ts'));

const allResults = [];

for (const file of allSrcFiles) {
  try {
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNum = i + 1;
      
      if (hasSpanishText(line)) {
        allResults.push({
          archivo: file,
          linea: lineNum,
          texto: line.trim().substring(0, 200)
        });
      }
    }
  } catch {}
}

// Deduplicar
const unique = [];
const seen = new Set();
for (const r of allResults) {
  const key = `${r.archivo}:${r.linea}`;
  if (!seen.has(key)) {
    seen.add(key);
    unique.push(r);
  }
}

// Escribir CSV con escape correcto para comas en el texto
const csvRows = ['"archivo","linea","texto"'];
for (const r of unique) {
  const escapedText = r.texto.replace(/"/g, '""');
  // El texto ya está entre comillas, las comas internas están protegidas
  csvRows.push(`"${r.archivo}",${r.linea},"${escapedText}"`);
}
const csv = csvRows.join('\n');
fs.writeFileSync('docs/nemotron/B3-TEXTO-DIRECTO.csv', csv);
console.log(`B3: ${unique.length} líneas con texto en español hardcodeado`);