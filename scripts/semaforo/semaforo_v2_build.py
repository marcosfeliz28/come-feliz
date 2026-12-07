"""
Builds and checks the review workbook of the traffic light, version 2. See semaforo_v2.py for the steps.

Every color in the workbook comes from the app's engine (motor.json, written by
src/lib/__tests__/semaforoExport.test.ts) or from formulas that replay it on the values in the sheet:
with the current cut points, «Color final simulado» must equal «Color en la app (esta versión)» on
every row («Comprobación»), and `verify` checks it after LibreOffice recalculates the file.
"""
import json
import re
from collections import Counter

from openpyxl import Workbook, load_workbook
from openpyxl.comments import Comment
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

VERSION_DATE = '3 de octubre de 2026'

LIGHT = {'green': 'Verde', 'yellow': 'Amarillo', 'orange': 'Naranja', 'red': 'Rojo'}
NO_COLOR = {
    'missingNutrients': 'Sin color (faltan datos)',
    'addedSugarUnknown': 'Sin color (depende del azúcar añadido)',
    'lowEnergy': 'Sin color (no aplica)',
    'otherGroup': 'Sin color (no aplica)',
    'noGroup': 'Sin color (no aplica)',
    'invalidData': 'Sin color (datos inválidos)',
    'invalidCriteria': 'Cortes inválidos',
}
RESULTS = ['Verde', 'Amarillo', 'Naranja', 'Rojo', 'Sin color (faltan datos)', 'Sin color (depende del azúcar añadido)',
           'Sin color (no aplica)', 'Sin color (datos inválidos)', 'Cortes inválidos']
GROUP = {'protein': 'Proteína', 'processed': 'Procesado (embutidos)', 'dairy': 'Lácteo', 'veg': 'Vegetal', 'fruit': 'Fruta',
         'starch': 'Víveres y granos', 'fat': 'Grasa', 'treat': 'Dulce o picadera', 'drink': 'Bebida', 'plantDrink': 'Bebida vegetal',
         'mixed': 'Plato mixto', 'other': 'Otro'}
PREP = {'deepFried': 'Frito en abundante aceite', 'fried': 'Frito en sartén', 'noAddedFat': 'Sin grasa añadida', None: '—'}
SUGAR = {'none': 'Ninguno', 'all': 'Todo', 'unknown': 'Desconocido'}
CAT = {'dominican': 'Plato dominicano', 'latin': 'Plato latino', 'protein': 'Proteína', 'vegetable': 'Vegetal', 'fruit': 'Fruta',
       'grain': 'Víveres y granos', 'dairy': 'Lácteo', 'snack': 'Picadera', 'drink': 'Bebida', 'sweet': 'Dulce', 'fat': 'Grasa', 'other': 'Otro'}
RULE = {
    'score': 'Puntuación',
    'proteinCut': 'Proteína o lácteo: verde desde el corte de proteínas',
    'drinkCap': 'Bebida o jugo: como máximo naranja',
    'processedCap': 'Carne procesada: como máximo naranja',
    'treatCap': 'Dulce o picadera: como máximo naranja',
    'sweetenedCap': 'Víveres, granos o cereales endulzados: como máximo naranja',
    'deepFriedCap': 'Frito en abundante aceite, empanizado o rebozado: como máximo naranja',
    'sodiumCap': 'Sodio alto (> 600 mg/100 g): nunca verde; > 1500 mg: como máximo naranja',
    'satFatCap': 'Grasa saturada alta (> 5 g/100 g): nunca verde; > 10 g: como máximo naranja',
    'alcohol': 'Alcohol: rojo, con mensaje propio',
    'missingNutrients': 'Faltan nutrientes (ausente no es cero)',
    'addedSugarUnknown': 'Depende del azúcar añadido',
    'lowEnergy': 'Menos de 5 kcal por 100 g',
    'otherGroup': 'Grupo «Otro» (especias, condimentos…)',
    'noGroup': 'Sin grupo',
    'invalidData': 'Datos imposibles',
    'invalidCriteria': 'Cortes inválidos',
}
NUTRIENT = [  # key, label, unit, daily value, kind
    ('protein', 'Proteína', 'g', 50, 'Favorecer'),
    ('fiber', 'Fibra', 'g', 28, 'Favorecer'),
    ('vitA', 'Vitamina A', 'µg RAE', 900, 'Favorecer'),
    ('vitC', 'Vitamina C', 'mg', 90, 'Favorecer'),
    ('calcium', 'Calcio', 'mg', 1300, 'Favorecer'),
    ('iron', 'Hierro', 'mg', 18, 'Favorecer'),
    ('magnesium', 'Magnesio', 'mg', 420, 'Favorecer'),
    ('potassium', 'Potasio', 'mg', 4700, 'Favorecer'),
    ('satFat', 'Grasa saturada', 'g', 20, 'Limitar'),
    ('sugar', 'Azúcares (totales en los datos; el límite es para añadidos)', 'g', 50, 'Limitar'),
    ('sodium', 'Sodio', 'mg', 2300, 'Limitar'),
]
NUTRIENT_ES = {'protein': 'proteína', 'fiber': 'fibra', 'vitA': 'vitamina A', 'vitC': 'vitamina C', 'calcium': 'calcio', 'iron': 'hierro',
               'magnesium': 'magnesio', 'potassium': 'potasio', 'satFat': 'grasa saturada', 'sugar': 'azúcares', 'sodium': 'sodio'}

# ---------- Styles (same as the original workbook) ----------
ARIAL = lambda **k: Font(name='Arial', size=k.pop('size', 10), **k)  # noqa: E731
HEAD_FILL = PatternFill('solid', fgColor='FFD9480F')
SEC_FILL = PatternFill('solid', fgColor='FF5C5C5C')
INPUT = PatternFill('solid', fgColor='FFFFF2CC')
CALC = PatternFill('solid', fgColor='FFEDEDED')
SNAP = PatternFill('solid', fgColor='FFE8EEF7')
RED_FILL = PatternFill('solid', fgColor='FFF4C7C3')
LIGHT_FILL = {'Verde': 'FFD8EBD3', 'Amarillo': 'FFFFF2B3', 'Naranja': 'FFFCD9B6', 'Rojo': 'FFF4C7C3'}
thin = Side(style='thin', color='FFBFBFBF')
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical='top')

RULES_SHEET = '1. Reglas'
R = f"'{RULES_SHEET}'"
CUT_G, CUT_Y, CUT_O, CUT_P = f'{R}!$G$3', f'{R}!$G$4', f'{R}!$G$5', f'{R}!$G$6'
CUTS_OK = f'{R}!$B$8'
DV_ROW0 = 13  # first daily-value row on «1. Reglas»
DV = {k: f'{R}!$B${DV_ROW0 + i}' for i, (k, *_rest) in enumerate(NUTRIENT)}


def section(ws, row, text, ncols, fill=SEC_FILL):
    ws.cell(row=row, column=1, value=text).font = ARIAL(b=True, color='FFFFFFFF')
    for c in range(1, ncols + 1):
        ws.cell(row=row, column=c).fill = fill
        ws.cell(row=row, column=c).alignment = WRAP
    ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=ncols)
    ws.row_dimensions[row].height = 32


def header(ws, row, names):
    for i, n in enumerate(names, 1):
        c = ws.cell(row=row, column=i, value=n)
        c.font = ARIAL(b=True, color='FFFFFFFF')
        c.fill = HEAD_FILL
        c.alignment = Alignment(wrap_text=True, vertical='center')
        c.border = BOX
    ws.row_dimensions[row].height = 58


def put(ws, row, col, value, fill=None, bold=False, color=None, fmt=None):
    c = ws.cell(row=row, column=col, value=value)
    c.font = ARIAL(b=bold, **({'color': color} if color else {}))
    c.alignment = WRAP
    c.border = BOX
    if fill:
        c.fill = fill
    if fmt:
        c.number_format = fmt
    return c


def validation(ws, rng, kind, formula1=None, formula2=None, operator=None, title='Valor no válido', error='', prompt=None):
    dv = DataValidation(type=kind, formula1=formula1, formula2=formula2, operator=operator, allow_blank=True,
                        showErrorMessage=True, errorTitle=title, error=error, errorStyle='stop')
    if prompt:
        dv.showInputMessage = True
        dv.promptTitle = 'Cómo llenarlo'
        dv.prompt = prompt
    dv.add(rng)
    ws.add_data_validation(dv)


def list_validation(ws, rng, values, what):
    validation(ws, rng, 'list', formula1='"' + ','.join(values) + '"',
               error=f'Elija {what} de la lista: {", ".join(values)}.', prompt=f'Elija {what} de la lista.')


def app_result(e):
    """The engine's result in the workbook's words."""
    if e['status'] == 'complete':
        return LIGHT[e['light']]
    return NO_COLOR[e['rule']]


def reason(e):
    """Why, in words (the engine's rule; missing nutrients named)."""
    text = RULE[e['rule']]
    if e['rule'] == 'missingNutrients':
        text += ': ' + ', '.join(NUTRIENT_ES[k] for k in e['missing'])
    elif e['rule'] == 'addedSugarUnknown' and e['lightRange']:
        text += f": {LIGHT[e['lightRange'][0]].lower()} si todo es añadido, {LIGHT[e['lightRange'][1]].lower()} si nada"
    elif e['rule'] == 'invalidData':
        text += ': ' + ', '.join(e['problems'])
    return text


# ---------- Formulas that replay the engine on the sheet's values ----------
# Columns of the two food sheets, by key (the letters follow from the order).
SPEC = [
    ('id', 'ID (no cambiar)'), ('name', 'Alimento'), ('category', 'Categoría'), ('source', 'Fuente (ID original)'),
    ('dataSet', 'Conjunto de datos USDA'), ('state', 'Estado (según el nombre)'),
    ('group', 'Grupo nutricional'), ('format', 'Formato'), ('prep', 'Preparación'), ('sugarBasis', 'Azúcar añadido'), ('sweetened', 'Endulzado (según el nombre)'), ('alcohol', 'Alcohol'),
    ('kcal', 'kcal por 100 g'), ('protein', 'Proteína (g/100 g)'), ('carbs', 'Carbohidratos (g/100 g)'), ('fat', 'Grasa total (g/100 g)'),
] + [(k, f'{label} ({unit}/100 g)') for k, label, unit, *_r in NUTRIENT if k != 'protein'] + [
    ('missing', 'Nutrientes que faltan'), ('dataProblems', 'Problemas de datos'),
    ('lo', 'Puntuación si todo el azúcar es añadido'), ('hi', 'Puntuación si nada es añadido'),
    ('byScore', 'Color solo por la puntuación (cortes activos)'), ('rulesLo', 'Color con reglas — todo añadido'), ('rulesHi', 'Color con reglas — nada añadido'),
    ('final', 'Color final simulado'), ('old', 'Color en la app — versión anterior (foto del archivo original)'), ('new', 'Color en la app — esta versión (foto)'),
    ('rule', 'Regla que decidió (esta versión)'), ('reason', 'Motivo (esta versión)'), ('check', 'Comprobación: simulado = app'),
    ('agree', '¿De acuerdo?'), ('proposed', 'Color propuesto'), ('comment', 'Comentario o fuente'), ('control', 'Control de la respuesta'),
]
COLS = [h for _k, h in SPEC]
COL = {k: get_column_letter(i) for i, (k, _h) in enumerate(SPEC, 1)}
IDX = {k: i for i, (k, _h) in enumerate(SPEC, 1)}
COL_FINAL, COL_OLD, COL_NEW, COL_CHECK, COL_CONTROL = COL['final'], COL['old'], COL['new'], COL['check'], COL['control']
# Physical limits per 100 g (src/lib/foodQuality.ts, MAX_PER_100G).
MAX = {'protein': 100, 'carbs': 100, 'fat': 100, 'fiber': 100, 'sugar': 100, 'satFat': 100, 'sodium': 40000, 'potassium': 60000,
       'calcium': 40000, 'iron': 1000, 'magnesium': 30000, 'vitC': 20000, 'vitA': 50000}


def c(key, r):
    return f'{COL[key]}{r}'


def joined(parts):
    j = '&'.join(parts)
    return f'=IF(LEN({j})=0,"",LEFT({j},LEN({j})-2))'


def f_missing(r):
    parts = []
    for k, *_rest in NUTRIENT:
        cond = f'AND({c("sugarBasis", r)}<>"Ninguno",NOT(ISNUMBER({c(k, r)})))' if k == 'sugar' else f'NOT(ISNUMBER({c(k, r)}))'
        parts.append(f'IF({cond},"{NUTRIENT_ES[k]}, ","")')
    return joined(parts)


def f_data_problems(r):
    """Values that can't be right, as the app checks them (dataProblems)."""
    values = f'{c("kcal", r)}:{c("sodium", r)}'
    parts = [f'IF(COUNTIF({values},"<0")>0,"valor negativo, ","")', f'IF(N({c("kcal", r)})>902,"más de 902 kcal, ","")']
    parts += [f'IF(N({c(k, r)})>{m},"{NUTRIENT_ES.get(k, {"carbs": "carbohidratos", "fat": "grasa"}.get(k, k))} por encima de lo posible, ","")' for k, m in MAX.items()]
    parts.append(f'IF(N({c("protein", r)})+N({c("carbs", r)})+N({c("fat", r)})>101,"más de 100 g de macronutrientes, ","")')
    parts.append(f'IF(AND(ISNUMBER({c("satFat", r)}),{c("satFat", r)}>N({c("fat", r)})+0.5),"grasa saturada mayor que la grasa, ","")')
    parts.append(f'IF(AND(ISNUMBER({c("sugar", r)}),{c("sugar", r)}>N({c("carbs", r)})+0.5),"azúcares mayores que los carbohidratos, ","")')
    return joined(parts)


def f_score(r, added):
    """NRF8.3 per 100 kcal, rounded like the app (Math.round(x × 10) / 10: half up, also below zero)."""
    k = f'${c("kcal", r)}'
    good = '+'.join(f'MIN(100,{c(n, r)}*(100/{k})/{DV[n]}*100)' for n in ('protein', 'fiber', 'vitA', 'vitC', 'calcium', 'iron', 'magnesium', 'potassium'))
    bad = f'{c("satFat", r)}*(100/{k})/{DV["satFat"]}*100+({added})*(100/{k})/{DV["sugar"]}*100+{c("sodium", r)}*(100/{k})/{DV["sodium"]}*100'
    return f'=IF(OR(NOT(ISNUMBER({k})),{k}<5,{c("missing", r)}<>"",{c("dataProblems", r)}<>""),"",INT((({good})-({bad}))*10+0.5)/10)'


def by_cuts(s):
    return f'IF({s}>={CUT_G},"Verde",IF({s}>={CUT_Y},"Amarillo",IF({s}>={CUT_O},"Naranja","Rojo")))'


def f_by_score(r):
    lo, hi = c('lo', r), c('hi', r)
    return (f'=IF({CUTS_OK}<>"Correctos","Cortes inválidos",IF({lo}="","",IF({by_cuts(lo)}={by_cuts(hi)},{by_cuts(lo)},'
            f'{by_cuts(lo)}&" a "&{by_cuts(hi)})))')


def f_with_rules(r, s):
    g, h, i, sw = c('group', r), c('format', r), c('prep', r), c('sweetened', r)
    base = by_cuts(s)
    protein = f'IF(AND(OR({g}="Proteína",{g}="Lácteo"),{s}>={CUT_P}),"Verde",{base})'
    capped = (f'OR({g}="Bebida",AND({h}="Líquido",OR({g}="Fruta",{g}="Vegetal")),{g}="Procesado (embutidos)",'
              f'{g}="Dulce o picadera",AND({g}="Víveres y granos",{sw}="Sí"),{i}="Frito en abundante aceite")')
    return f'=IF(OR({CUTS_OK}<>"Correctos",{s}=""),"",IF(AND({capped},OR({protein}="Verde",{protein}="Amarillo")),"Naranja",{protein}))'


def f_final(r):
    """The app's order: cuts, group, data, group «Otro», energy, alcohol, missing nutrients, added-sugar range."""
    g, k, alc = c('group', r), c('kcal', r), c('alcohol', r)
    lo, hi = c('rulesLo', r), c('rulesHi', r)
    return (f'=IF({CUTS_OK}<>"Correctos","Cortes inválidos",'
            f'IF({g}="","Sin color (no aplica)",'
            f'IF({c("dataProblems", r)}<>"","Sin color (datos inválidos)",'
            f'IF({g}="Otro","Sin color (no aplica)",'
            f'IF(OR(NOT(ISNUMBER({k})),{k}<5),"Sin color (no aplica)",'
            f'IF({alc}="Sí","Rojo",'
            f'IF({c("missing", r)}<>"","Sin color (faltan datos)",'
            f'IF({lo}<>{hi},"Sin color (depende del azúcar añadido)",{lo}))))))))')


def food_sheet(wb, title, intro, rows, original):
    ws = wb.create_sheet(title)
    ncols = len(COLS)
    section(ws, 1, intro, ncols)
    header(ws, 2, COLS)
    old_by_id = {o['id']: o for o in original}
    for n, x in enumerate(rows):
        r = 3 + n
        e = x['evaluation']
        q = x['quality'] or {}
        src = x['source']
        source = {'usda': f"USDA FDC {src['id']}", 'cofid': f"CoFID {src['id']}"}.get(src['kind'], 'Receta propia de la app (sin registro)')
        category = CAT.get(x['category'], x['category']) if x['list'] == 'app' else (x['category'] or '—')
        old = old_by_id[x['id']]
        cells = {
            'id': x['id'], 'name': x['name'], 'category': category, 'source': source, 'dataSet': src['dataSet'] or '—', 'state': x['state'],
            'group': GROUP.get(q.get('group'), ''), 'format': 'Líquido' if q.get('liquid') else 'Sólido', 'prep': PREP[q.get('preparation')],
            'sugarBasis': SUGAR[q.get('addedSugar', 'unknown')], 'sweetened': 'Sí' if q.get('sweetened') else 'No',
            'alcohol': 'Sí' if q.get('alcohol') else 'No',
            'kcal': x['per100g']['kcal'], 'protein': x['per100g']['protein'], 'carbs': x['per100g']['carbs'], 'fat': x['per100g']['fat'],
            **{k: x['values'][k] for k, *_r in NUTRIENT if k != 'protein'},
            'missing': f_missing(r), 'dataProblems': f_data_problems(r),
            'lo': f_score(r, f'IF({c("sugarBasis", r)}="Ninguno",0,{c("sugar", r)})'),
            'hi': f_score(r, f'IF({c("sugarBasis", r)}="Todo",{c("sugar", r)},0)'),
            'byScore': f_by_score(r), 'rulesLo': f_with_rules(r, c('lo', r)), 'rulesHi': f_with_rules(r, c('hi', r)), 'final': f_final(r),
            'old': old['color'], 'new': app_result(e), 'rule': RULE[e['rule']], 'reason': reason(e),
            'check': f'=IF({c("final", r)}={c("new", r)},"Coincide","Distinto")',
            'agree': 'Pendiente', 'proposed': None, 'comment': None,
            'control': f'=IF(AND({c("agree", r)}="No",{c("proposed", r)}="",{c("comment", r)}=""),"Falta color propuesto o comentario","")',
        }
        inputs = {'group', 'format', 'prep', 'sugarBasis', 'sweetened', 'alcohol', 'agree', 'proposed', 'comment'}
        calc = {'missing', 'dataProblems', 'lo', 'hi', 'byScore', 'rulesLo', 'rulesHi', 'final', 'check', 'control'}
        snap = {'old', 'new', 'rule', 'reason'}
        for key, _h in SPEC:
            fill = INPUT if key in inputs else CALC if key in calc else SNAP if key in snap else None
            put(ws, r, IDX[key], cells[key], fill=fill, bold=key in ('final', 'new'), fmt='0.0' if key in ('lo', 'hi') else None)
    last = 2 + len(rows)
    # Validations: categories, answers, colors, values.
    rng = lambda k: f'{COL[k]}3:{COL[k]}{last}'  # noqa: E731
    list_validation(ws, rng('group'), list(GROUP.values()), 'un grupo')
    list_validation(ws, rng('format'), ['Sólido', 'Líquido'], 'el formato')
    list_validation(ws, rng('prep'), list(PREP.values()), 'la preparación')
    list_validation(ws, rng('sugarBasis'), list(SUGAR.values()), 'el azúcar añadido')
    list_validation(ws, rng('alcohol'), ['No', 'Sí'], 'si tiene alcohol')
    list_validation(ws, rng('sweetened'), ['No', 'Sí'], 'si está endulzado')
    list_validation(ws, rng('agree'), ['Pendiente', 'Sí', 'No'], 'una respuesta')
    list_validation(ws, rng('proposed'), ['Verde', 'Amarillo', 'Naranja', 'Rojo', 'Sin color'], 'un color')
    validation(ws, f'{COL["kcal"]}3:{COL["sodium"]}{last}', 'decimal', '0', '100000', 'between',
               error='Escriba un número desde 0 (por 100 g, en la unidad de la columna). Deje la celda vacía si el dato no se conoce: vacío no es cero.',
               prompt='Por 100 g. Vacío = dato desconocido (no es cero).')
    # Colors of the results.
    for key in ('byScore', 'rulesLo', 'rulesHi', 'final', 'old', 'new'):
        col = COL[key]
        for word, fill in LIGHT_FILL.items():
            ws.conditional_formatting.add(f'{col}3:{col}{last}', FormulaRule(formula=[f'{col}3="{word}"'], fill=PatternFill('solid', fgColor=fill)))
    for key, test in (('check', '="Distinto"'), ('control', '<>""'), ('dataProblems', '<>""')):
        col = COL[key]
        ws.conditional_formatting.add(f'{col}3:{col}{last}', FormulaRule(formula=[f'{col}3{test}'], fill=RED_FILL))
    widths = {'id': 16, 'name': 34, 'category': 18, 'source': 18, 'dataSet': 12, 'state': 12, 'group': 16, 'format': 10, 'prep': 16, 'sugarBasis': 12,
              'alcohol': 8, 'sweetened': 10, 'missing': 22, 'dataProblems': 18, 'lo': 11, 'hi': 11, 'byScore': 16, 'rulesLo': 13, 'rulesHi': 13, 'final': 18,
              'old': 16, 'new': 18, 'rule': 26, 'reason': 36, 'check': 12, 'agree': 12, 'proposed': 13, 'comment': 30, 'control': 22}
    for key, _h in SPEC:
        ws.column_dimensions[COL[key]].width = widths.get(key, 10)
    ws.freeze_panes = 'C3'
    ws.auto_filter.ref = f'A2:{get_column_letter(ncols)}{last}'
    ws.cell(row=2, column=IDX['old']).comment = Comment('Columna «Color en la app» del archivo original (Come_Feliz_revision_semaforo.xlsx): no se recalcula.', 'Come Feliz')
    ws.cell(row=2, column=IDX['new']).comment = Comment('Lo que da la app con este criterio (motor.json). Foto fija: no cambia al tocar los cortes.', 'Come Feliz')
    ws.cell(row=2, column=IDX['final']).comment = Comment('Fórmula que repite las reglas de la app con los cortes activos de «1. Reglas» y los valores de esta fila.', 'Come Feliz')
    return ws, last


def rules_sheet(wb, data, version):
    ws = wb.create_sheet(RULES_SHEET)
    section(ws, 1, 'PUNTOS DE CORTE (experimentales) — escriba una propuesta en la columna E para simular su efecto; la app no cambia', 7)
    header(ws, 2, ['Punto de corte', 'Valor actual', 'Qué significa', 'De dónde sale', 'Valor propuesto', 'Comentario', 'Valor activo (propuesta si es un número; si no, el actual)'])
    p = data['wholeList']['percentiles']
    cuts = [
        ('Verde desde', 35, 'Puntuación ≥ corte → verde',
         f'Elegido por el equipo en la versión anterior mirando cómo se repartían las puntuaciones. No es un umbral clínico. Con los datos de hoy (percentil 75 de las puntuaciones únicas: {p["p75"]}) ya no coincide con un percentil: queda como valor experimental.'),
        ('Amarillo desde', 10, 'Corte amarillo ≤ puntuación < corte verde → amarillo', f'Igual que el anterior (percentil 40 de hoy: {p["p40"]}). Experimental.'),
        ('Naranja desde', -10, 'Corte naranja ≤ puntuación < corte amarillo → naranja; por debajo, rojo', f'Igual que el anterior (percentil 10 de hoy: {p["p10"]}). Experimental.'),
        ('Proteína y lácteos: verde desde', 15, 'Proteínas y lácteos con puntuación ≥ corte → verde',
         'Número elegido por el equipo, sin fuente. Pendiente de revisión: cambia el color de los alimentos con regla «verde desde el corte de proteínas».'),
    ]
    for i, (a, b, c, d) in enumerate(cuts, start=3):
        put(ws, i, 1, a, bold=True)
        put(ws, i, 2, b, color='FF0000FF')
        put(ws, i, 3, c)
        put(ws, i, 4, d)
        put(ws, i, 5, None, fill=INPUT)
        put(ws, i, 6, None, fill=INPUT)
        put(ws, i, 7, f'=IF(ISNUMBER(E{i}),E{i},B{i})', fill=CALC, bold=True)
    validation(ws, 'E3:E6', 'decimal', '-1000', '1000', 'between',
               error='Escriba un número entre −1000 y 1000 (valen 0 y los negativos), o deje la celda vacía para usar el valor actual.',
               prompt='Un número entre −1000 y 1000. Vacío = se usa el valor actual. 0 es un valor válido.')
    put(ws, 8, 1, 'Orden de los cortes', bold=True)
    put(ws, 8, 2, '=IF(AND(ISNUMBER(G3),ISNUMBER(G4),ISNUMBER(G5),ISNUMBER(G6)),IF(AND(G3>G4,G4>G5),"Correctos","ERROR: deben ir de mayor a menor (verde > amarillo > naranja)"),"ERROR: falta un número")', fill=CALC, bold=True)
    ws.merge_cells('B8:G8')
    ws.conditional_formatting.add('B8', FormulaRule(formula=['LEFT(B8,5)="ERROR"'], fill=RED_FILL))
    put(ws, 9, 1, 'Versión del criterio', bold=True)
    put(ws, 9, 2, f'=IF(AND(G3=B3,G4=B4,G5=B5,G6=B6),"{version}","{version}+propuesta")', fill=CALC)
    ws.merge_cells('B9:G9')

    section(ws, 11, 'VALORES DIARIOS DE LA PUNTUACIÓN (NRF8.3 por 100 kcal; fijos, no se editan) — fuente S2, A VERIFICAR', 7)
    header(ws, 12, ['Nutriente', 'Valor diario', 'Unidad (por 100 g en los datos)', 'Favorecer o limitar', 'Nota', '', ''])
    notes = {'sugar': 'El valor diario de 50 g de la FDA es para azúcares AÑADIDOS. Los datos solo traen azúcares totales: se usa un rango (todo añadido / nada añadido). Usar azúcares libres (OMS) sería un cambio de modelo, no un ajuste.',
             'protein': 'Cada nutriente a favorecer cuenta hasta 100 % de su valor diario.',
             'vitA': 'En µg de equivalentes de actividad de retinol (RAE), no en UI.'}
    for i, (k, label, unit, dv, kind) in enumerate(NUTRIENT):
        r = DV_ROW0 + i
        put(ws, r, 1, label)
        put(ws, r, 2, dv, fill=CALC)
        put(ws, r, 3, unit)
        put(ws, r, 4, kind)
        put(ws, r, 5, notes.get(k, ''))
        ws.merge_cells(start_row=r, start_column=5, end_row=r, end_column=7)

    first_rule_row = DV_ROW0 + len(NUTRIENT) + 2
    section(ws, first_rule_row, 'REGLAS DE ESTA VERSIÓN (experimental) — marque si está de acuerdo; si dice «No» o «Con cambios», escriba qué cambiaría', 7)
    header(ws, first_rule_row + 1, ['#', 'Regla', 'Cómo funciona en la app', 'Qué cambió respecto a la versión anterior', '¿De acuerdo?', 'Qué cambiaría o por qué', 'Control'])
    rules = [
        ('R1', 'Puntuación de densidad de nutrientes', 'NRF8.3 por 100 kcal (índice Nutrient Rich Foods sin vitamina E, que falta en casi todos los datos) [S1]: suma el % del valor diario de 8 nutrientes (hasta 100 % cada uno) y resta el de 3 a limitar.', 'Igual.'),
        ('R2', 'Azúcar añadido como rango', 'Los datos no traen azúcares añadidos. Se calcula la puntuación con todo el azúcar como añadido y sin nada añadido. Si los dos extremos dan el mismo color, ese es el color; si no, «Sin color (depende del azúcar añadido)». Frutas, vegetales, lácteos naturales, carnes, jugos 100 % y víveres enteros: nada añadido. Azúcar, miel, siropes y refrescos regulares: todo añadido.', 'Antes se restaban los azúcares totales de casi todo, como si fueran añadidos.'),
        ('R3', 'Colores por la puntuación', 'Con los cortes activos de arriba: verde, amarillo, naranja o rojo.', 'Los cortes son los mismos, ahora rotulados como experimentales.'),
        ('R4', 'Proteínas y lácteos', 'Verde desde el corte de proteínas (15). Pueden ser naranja o rojo por su puntuación: el grupo no anula sodio, grasa saturada ni azúcar.', 'Se quitó el mínimo amarillo.'),
        ('R5', 'Sin pisos por grupo', 'Vegetales, frutas, grasas y víveres van por su puntuación. Ningún grupo mejora un color; no hay verde por el nombre.', 'Se quitaron: vegetales y frutas nunca peor que amarillo; víveres y granos siempre amarillo; grasas amarillas; mantequilla naranja fija.'),
        ('R6', 'Grupo y formato separados', 'Las bebidas (agua de coco, refrescos, café con azúcar) y los jugos de fruta o vegetales: como máximo naranja. La leche es lácteo y líquido: se juzga como lácteo. Las bebidas vegetales (avena, almendra, soya, arroz, coco para beber) tienen su propio grupo, y los caldos son platos mixtos: se juzgan por su puntuación. Lo que se bebe no entra en el plato.', 'Antes el agua de coco era «grasa» en la lista general, la mantequilla «lácteo», las leches vegetales repartidas entre lácteo, proteína y bebida, y los jugos dependían del conjunto de datos de USDA.'),
        ('R7', 'Carnes procesadas', 'Como máximo naranja.', 'Igual.'),
        ('R8', 'Dulces, postres y picaderas; víveres, granos y cereales endulzados', 'Como máximo naranja. Endulzado se lee del nombre (granola, cereales azucarados…).', 'Igual (el tope de los víveres y granos endulzados se conserva de la versión anterior).'),
        ('R9', 'Preparación', 'Frito en abundante aceite, empanizado o rebozado: como máximo naranja. Frito en sartén: por su puntuación (la grasa ya está en sus valores). Sin grasa añadida: por su puntuación. Se lee de la descripción del registro, nunca de la palabra «frito» sola.', 'Antes todo lo que decía «frito» era como máximo naranja, incluido el huevo frito sin grasa añadida.'),
        ('R10', 'Alcohol', 'Rojo, con mensaje propio: no hay una cantidad sin riesgo [S6]. Por su contenido de alcohol (desde 0,5 g por 100 g) cuando el registro lo trae.', 'Antes se decidía por el nombre (la cerveza de raíz y la cerveza sin alcohol salían como alcohol).'),
        ('R11', 'Datos', 'Un nutriente que falta no es cero: sin color y se dice cuál falta. Menos de 5 kcal por 100 g o grupo «Otro»: sin color. Valores imposibles (negativos, partes mayores que el todo, unidades equivocadas): sin color.', 'Antes el motivo decía «sin registro USDA» aunque el alimento tuviera ID de USDA.'),
        ('R12', 'Grasas por sus valores', 'Aceite de oliva, de coco y de palma se juzgan por sus propios valores (grasa saturada), sin suponerlos equivalentes.', 'Antes todas las grasas líquidas eran amarillas.'),
    ]
    for n, (a, b, c, d) in enumerate(rules):
        r = first_rule_row + 2 + n
        put(ws, r, 1, a, bold=True)
        put(ws, r, 2, b, bold=True)
        put(ws, r, 3, c)
        put(ws, r, 4, d)
        put(ws, r, 5, 'Pendiente', fill=INPUT)
        put(ws, r, 6, None, fill=INPUT)
        put(ws, r, 7, f'=IF(AND(OR(E{r}="No",E{r}="Con cambios"),F{r}=""),"Falta el comentario","")', fill=CALC)
    last_rule = first_rule_row + 1 + len(rules)
    list_validation(ws, f'E{first_rule_row + 2}:E{last_rule}', ['Pendiente', 'Sí', 'No', 'Con cambios'], 'una respuesta')
    ws.conditional_formatting.add(f'G{first_rule_row + 2}:G{last_rule}', FormulaRule(formula=[f'G{first_rule_row + 2}<>""'], fill=RED_FILL))
    for col, w in zip('ABCDEFG', (24, 26, 60, 44, 14, 36, 22)):
        ws.column_dimensions[col].width = w
    ws.freeze_panes = 'A3'
    return ws, (first_rule_row + 2, last_rule)


def build(original, motor_path, out_path):
    data = json.load(open(motor_path, encoding='utf-8'))
    version = data['criteria']['version']
    assert data['criteria']['cuts'] == {'green': 35, 'yellow': 10, 'orange': -10} and data['criteria']['proteinGreenFrom'] == 15, 'cut points changed: update rules_sheet'
    rows = data['rows']
    app = [x for x in rows if x['list'] == 'app']
    general = [x for x in rows if x['list'] == 'general']
    # Same rows, same order, same IDs as the original workbook.
    assert [x['id'] for x in app] == [o['id'] for o in original['app']]
    assert [x['id'] for x in general] == [o['id'] for o in original['general']]

    wb = Workbook()
    wb.remove(wb.active)
    instructions(wb, data, version)
    _rules, rule_rows = rules_sheet(wb, data, version)
    food_sheet(wb, '2. Alimentos de la app (187)',
               'LOS 187 ALIMENTOS PROPIOS DE LA APP — mismos IDs y orden que el archivo original. Valores por 100 g tal como se come (bebidas también por 100 g, no por 100 ml). Amarillo claro: puede cambiarlo; gris: fórmula; azul: foto fija de la app.',
               app, original['app'])
    cases_sheet(wb, rows)
    rows = app + general  # the extra case records only feed «3. Casos para mirar»
    food_sheet(wb, '4. Lista general (649 comunes)',
               'MUESTRA DE LA LISTA GENERAL (USDA FoodData Central): los 649 alimentos comunes del archivo original, mismos IDs y orden. Opcional.',
               general, original['general'])
    diagnostics(wb, rows, original, data, rule_rows)
    changes_sheet(wb, rows, original)
    sources_sheet(wb)
    recipes_sheet(wb)
    wb.save(out_path)
    print('→', out_path)


def instructions(wb, data, version):
    ws = wb.create_sheet('Instrucciones')
    lines = [
        ('Come Feliz — Revisión del semáforo y del Plato Come Feliz (versión 2, experimental)', True),
        (f'Preparado el {VERSION_DATE} con el código de la app (src/lib/foodQuality.ts, función evaluateFood). Criterio: {version}. NO es un criterio validado.', False),
        ('', False),
        ('Qué cambió', True),
        ('Esta versión corrige errores técnicos (alimentos iguales con grupos distintos, mínimos por grupo que tapaban el sodio o la grasa saturada, «frito» leído de la palabra, datos que faltan contados como cero) y separa las decisiones nutricionales que siguen pendientes. El archivo original se conserva sin cambios: Come_Feliz_revision_semaforo.xlsx.', False),
        ('', False),
        ('Cómo usarlo', True),
        ('1. «3. Casos para mirar»: las dudas concretas (unos 15 minutos). Responda en la columna amarilla.', False),
        ('2. «1. Reglas»: escriba una propuesta de corte en la columna E. La columna G («Valor activo») usa su propuesta si es un número (también 0 o negativo); si la deja vacía, el valor actual. Si los cortes quedan fuera de orden, todo dice «Cortes inválidos».', False),
        ('3. «2. Alimentos de la app» y «4. Lista general»: «Color final simulado» repite las reglas de la app con los cortes activos y los valores de la fila. Puede cambiar el grupo, el formato, la preparación, el azúcar añadido o un valor para ver el efecto. «Color en la app» (azul) es una foto fija: la versión anterior y esta versión.', False),
        ('4. Si responde «No», escriba un color propuesto o un comentario: la columna «Control» lo recuerda.', False),
        ('5. «5. Diagnóstico» resume los colores (fórmulas y un conteo independiente) y comprueba que lo simulado coincide con la app. No se edita.', False),
        ('6. «6. Cambios» lista cada ID con el color anterior, el nuevo y el motivo.', False),
        ('', False),
        ('Leyenda de colores de celda', True),
        ('Amarillo claro: puede escribir. Gris: fórmula. Azul: foto fija de la app. Rojo: algo que revisar (orden de cortes, falta un comentario, simulado distinto de la app).', False),
        ('', False),
        ('Qué NO es este archivo', True),
        ('No es una recomendación oficial ni un criterio validado. Los cortes son experimentales: no son umbrales clínicos ni percentiles con valor clínico. Las fuentes de la pestaña «7. Fuentes» no se pudieron abrir desde el entorno de trabajo y están marcadas A VERIFICAR.', False),
        ('', False),
        ('Unidades', True),
        ('Todo por 100 g tal como se come, también las bebidas (USDA da sus valores por 100 g; no se convierte volumen a peso). Grasa saturada, fibra, azúcares y proteína en g; sodio, potasio, calcio, hierro, magnesio y vitamina C en mg; vitamina A en µg RAE. Una celda vacía es un dato desconocido, no un cero.', False),
    ]
    for i, (text, bold) in enumerate(lines, 1):
        c = ws.cell(row=i, column=2, value=text)
        c.font = ARIAL(b=bold, size=13 if i == 1 else 10)
        c.alignment = WRAP
    ws.column_dimensions['A'].width = 3
    ws.column_dimensions['B'].width = 120


def cases_sheet(wb, rows):
    by_id = {x['id']: x for x in rows if x['list'] != 'case'}
    for x in rows:
        by_id.setdefault(x['id'], x)

    def now(*ids):
        out = []
        for i in ids:
            x = by_id[i]
            e = x['evaluation']
            score = f" · {e['score']:g}" if e['score'] is not None else (f" · {e['scoreRange'][0]:g} a {e['scoreRange'][1]:g}" if e['scoreRange'] else '')
            out.append(f"{x['name']}: {app_result(e)}{score}")
        return '. '.join(out)

    ws = wb.create_sheet('3. Casos para mirar')
    section(ws, 1, 'DECISIONES NUTRICIONALES PENDIENTES — si solo tiene unos minutos, empiece aquí', 5)
    header(ws, 2, ['Caso', 'Hoy en la app (esta versión)', 'Por qué lo preguntamos', 'Pregunta', 'Su respuesta'])
    cases = [
        ('Jugo de naranja natural frente a la china entera', now('dr-jugo-naranja', 'fr-china'),
         'El jugo 100 % es fruta y líquido: el tope de lo que se bebe (R6) lo deja en naranja aunque su puntuación sea alta. La OMS cuenta los azúcares de los jugos como azúcares libres [S3, A VERIFICAR].', '¿Un jugo 100 % debe tener tope naranja, o ir por su puntuación?'),
        ('Agua de coco', now('dr-agua-coco', 'US170174'), 'Misma regla de lo que se bebe. Ahora es igual en las dos listas.', '¿Naranja es justo para el agua de coco sin azúcar?'),
        ('Jugo de limón y jugo de tomate', now('US167747', 'US170545'), 'Ahora son jugos (fruta o vegetal, líquidos) en todos los conjuntos de USDA. El jugo de limón se usa sobre todo como condimento.', '¿El jugo de limón debe tratarse como condimento (sin color) en vez de como bebida?'),
        ('Leche de avena frente a leche de almendras sin azúcar', now('US2705412', 'US174832'), 'Mismo grupo y mismas reglas; el color sale de sus valores. La de almendras está fortificada y tiene 15 kcal.', '¿Debe la fortificación subir tanto la puntuación?'),
        ('Batata y papa hervidas', now('do-batata-hervida', 'b-papa-hervida'), 'Se quitó el amarillo fijo de víveres y granos: van por su puntuación.', '¿Es correcto que puedan ser verdes?'),
        ('Corn flakes', now('b-corn-flakes'), 'Cereal fortificado: el hierro y las vitaminas añadidas suben la puntuación. Su azúcar añadido es desconocido.', '¿Debe un cereal refinado y fortificado poder ser verde?'),
        ('Carne molida 80/20 y queso amarillo', now('b-carne-molida-80-20', 'b-queso-amarillo'), 'La carne queda verde por el corte de proteínas (15); el queso, sin piso, queda naranja por sodio y grasa saturada.', '¿Es razonable el corte de 15 para proteínas y lácteos?'),
        ('Huevo frito en sartén y frito sin grasa añadida', now('do-huevo-frito', 'US2707156', 'b-huevo-hervido'), 'Frito en sartén ya no tiene tope (su grasa está en sus valores); sí lo tiene lo frito en abundante aceite.', '¿Debe el frito en sartén tener algún tope?'),
        ('Aceite, mayonesa y coco', now('b-aceite', 'b-mayonesa', 'fr-coco'), 'Sin el amarillo fijo de las grasas, van por su puntuación (grasa saturada y sodio).', '¿Es correcto que el aceite sea naranja y el coco rojo?'),
        ('Frutas en almíbar', now('US168178', 'US169112'), 'No sabemos cuánto azúcar es añadido: rojo si todo, amarillo si nada. Quedan sin color.', '¿Prefiere suponer una parte añadida (con qué fuente)?'),
        ('Leche entera de Foundation Foods', now('US746782', 'US171265'), 'El registro Foundation no trae fibra ni vitamina C: queda sin color en vez de suponer cero.', '¿Se puede usar 0 documentado para la fibra de la leche?'),
        ('Platos dominicanos sin receta', now('do-mangu', 'do-sancocho'), 'No hay recetas con ingredientes, pesos crudos y cocidos, agua, aceite y sal: no se descomponen ni tienen color. Ver «8. Plantilla de recetas».', '¿Puede aportar o validar recetas tipo?'),
        ('Plato con poco clasificado', 'Ejemplo: 490 g sin clasificar + 5 g de proteína + 5 g de vegetales → «Clasificado: 2 % del peso», sin felicitación.', 'El plato es por gramos anotados (no calorías ni superficie) y solo da veredicto con todo clasificado.', '¿Le parece útil mostrar el plato con poco clasificado, o es mejor ocultarlo por debajo de cierto %?'),
    ]
    for i, (a, b, c, d) in enumerate(cases, start=3):
        for j, v in enumerate((a, b, c, d), 1):
            put(ws, i, j, v, bold=(j == 1))
        put(ws, i, 5, None, fill=INPUT)
    for col, w in zip('ABCDE', (30, 52, 52, 40, 40)):
        ws.column_dimensions[col].width = w
    ws.freeze_panes = 'A3'


def counts(values):
    c = Counter(values)
    return [c.get(k, 0) for k in RESULTS]


def diagnostics(wb, rows, original, data, rule_rows):
    ws = wb.create_sheet('5. Diagnóstico (no editar)')
    section(ws, 1, 'DIAGNÓSTICO — no es una hoja para escribir. Resume y comprueba las demás.', 8)
    header(ws, 2, ['Resultado', 'App 187 — anterior (foto)', 'App 187 — esta versión (foto)', 'App 187 — simulado (fórmula)', 'App 187 — conteo independiente (Python)',
                   'General 649 — esta versión (foto)', 'General 649 — simulado (fórmula)', 'General 649 — conteo independiente (Python)'])
    app_sheet, gen_sheet = "'2. Alimentos de la app (187)'", "'4. Lista general (649 comunes)'"
    app = [x for x in rows if x['list'] == 'app']
    gen = [x for x in rows if x['list'] == 'general']
    app_counts = counts(app_result(x['evaluation']) for x in app)
    gen_counts = counts(app_result(x['evaluation']) for x in gen)
    old_app = Counter('Sin color (versión anterior)' if o['color'] == 'Sin color' else o['color'] for o in original['app'])
    for i, k in enumerate(RESULTS):
        r = 3 + i
        put(ws, r, 1, k, bold=True)
        put(ws, r, 2, f'=COUNTIF({app_sheet}!{COL_OLD}:{COL_OLD},A{r})' if k in LIGHT_FILL else (f'=COUNTIF({app_sheet}!{COL_OLD}:{COL_OLD},"Sin color")' if i == 4 else ''), fill=CALC)
        put(ws, r, 3, f'=COUNTIF({app_sheet}!{COL_NEW}:{COL_NEW},A{r})', fill=CALC)
        put(ws, r, 4, f'=COUNTIF({app_sheet}!{COL_FINAL}:{COL_FINAL},A{r})', fill=CALC)
        put(ws, r, 5, app_counts[i], fill=SNAP)
        put(ws, r, 6, f'=COUNTIF({gen_sheet}!{COL_NEW}:{COL_NEW},A{r})', fill=CALC)
        put(ws, r, 7, f'=COUNTIF({gen_sheet}!{COL_FINAL}:{COL_FINAL},A{r})', fill=CALC)
        put(ws, r, 8, gen_counts[i], fill=SNAP)
    tot = 3 + len(RESULTS)
    put(ws, tot, 1, 'Total', bold=True)
    for col in 'BCDEFGH':
        put(ws, tot, ' BCDEFGH'.index(col) + 1, f'=SUM({col}3:{col}{tot - 1})', fill=CALC, bold=True)
    put(ws, tot + 1, 1, 'Nota', bold=True)
    put(ws, tot + 1, 2, f'En la versión anterior, «Sin color» no distinguía el motivo: se cuenta en la fila «{RESULTS[4]}». Anterior: ' + ', '.join(f'{k} {v}' for k, v in sorted(old_app.items())))
    ws.merge_cells(start_row=tot + 1, start_column=2, end_row=tot + 1, end_column=8)

    r = tot + 3
    section(ws, r, 'COMPROBACIONES', 8)
    checks = [
        ('Orden de los cortes', f"={CUTS_OK}", 'Debe decir «Correctos».'),
        ('App 187: filas donde simulado ≠ app', f'=COUNTIF({app_sheet}!{COL_CHECK}:{COL_CHECK},"Distinto")', 'Con los cortes actuales (columna E vacía) debe ser 0. Con propuestas, las diferencias muestran su efecto.'),
        ('General 649: filas donde simulado ≠ app', f'=COUNTIF({gen_sheet}!{COL_CHECK}:{COL_CHECK},"Distinto")', 'Ídem.'),
        ('App 187: conteo de fórmulas = conteo independiente', f'=IF(SUMPRODUCT(--(C3:C{tot - 1}=E3:E{tot - 1}))={len(RESULTS)},"Coincide","NO COINCIDE")', 'Compara la foto contada con COUNTIF y con Python.'),
        ('General 649: conteo de fórmulas = conteo independiente', f'=IF(SUMPRODUCT(--(F3:F{tot - 1}=H3:H{tot - 1}))={len(RESULTS)},"Coincide","NO COINCIDE")', 'Ídem.'),
        ('Respuestas «No» sin color ni comentario', f'=COUNTIF({app_sheet}!{COL_CONTROL}:{COL_CONTROL},"Falta*")+COUNTIF({gen_sheet}!{COL_CONTROL}:{COL_CONTROL},"Falta*")', 'Debe ser 0 al devolver el archivo.'),
        ('Reglas «No» o «Con cambios» sin comentario', f"=COUNTIF({R}!G{rule_rows[0]}:G{rule_rows[1]},\"Falta*\")", 'Debe ser 0 al devolver el archivo.'),
        ('Filas sin color en la app (esta versión)', f'=COUNTIF({app_sheet}!{COL_NEW}:{COL_NEW},"Sin color*")+COUNTIF({gen_sheet}!{COL_NEW}:{COL_NEW},"Sin color*")', 'No desaparecen: cada una dice su motivo en «Motivo (esta versión)» y abajo.'),
    ]
    header(ws, r + 1, ['Comprobación', 'Resultado', 'Qué debe dar', '', '', '', '', ''])
    for i, (a, f, note) in enumerate(checks):
        put(ws, r + 2 + i, 1, a, bold=True)
        put(ws, r + 2 + i, 2, f, fill=CALC, bold=True)
        put(ws, r + 2 + i, 3, note)
        ws.merge_cells(start_row=r + 2 + i, start_column=3, end_row=r + 2 + i, end_column=8)
    r = r + 3 + len(checks)

    section(ws, r, 'LISTA GENERAL COMPLETA (13.552) CON ESTE CRITERIO — descripción de los datos, no umbrales', 8)
    w = data['wholeList']
    words = {'green': 'Verde', 'yellow': 'Amarillo', 'orange': 'Naranja', 'red': 'Rojo', 'incomplete:missingNutrients': RESULTS[4],
             'incomplete:addedSugarUnknown': RESULTS[5], 'notApplicable:lowEnergy': 'Sin color (no aplica): menos de 5 kcal',
             'notApplicable:otherGroup': 'Sin color (no aplica): grupo «Otro»', 'invalid:invalidData': RESULTS[7]}
    for i, (k, v) in enumerate(sorted(w['counts'].items(), key=lambda kv: -kv[1])):
        put(ws, r + 1 + i, 1, words.get(k, k))
        put(ws, r + 1 + i, 2, v)
    r = r + 1 + len(w['counts'])
    put(ws, r, 1, 'Puntuaciones únicas (azúcar añadido conocido)', bold=True)
    put(ws, r, 2, w['singleScores'])
    put(ws, r + 1, 1, 'Percentiles 10 / 40 / 75', bold=True)
    put(ws, r + 1, 2, f"{w['percentiles']['p10']} / {w['percentiles']['p40']} / {w['percentiles']['p75']}")
    put(ws, r + 1, 3, 'Solo describen cómo se reparten las puntuaciones de hoy. No son umbrales clínicos y ya no coinciden con los cortes (35 / 10 / −10).')
    ws.merge_cells(start_row=r + 1, start_column=3, end_row=r + 1, end_column=8)
    r += 3

    section(ws, r, 'FILAS SIN COLOR Y SU MOTIVO (esta versión)', 8)
    header(ws, r + 1, ['ID', 'Lista', 'Alimento', 'Resultado', 'Motivo', '', '', ''])
    n = r + 2
    for x in rows:
        e = x['evaluation']
        if e['status'] == 'complete':
            continue
        for j, v in enumerate((x['id'], 'App' if x['list'] == 'app' else 'General', x['name'], app_result(e), reason(e)), 1):
            put(ws, n, j, v)
        ws.merge_cells(start_row=n, start_column=5, end_row=n, end_column=8)
        n += 1
    for col, wd in zip('ABCDEFGH', (40, 16, 30, 18, 18, 18, 18, 18)):
        ws.column_dimensions[col].width = wd
    ws.freeze_panes = 'A3'
    ws.protection.sheet = True  # read-only: a diagnostic, not an input


def change_reason(x, old):
    """Why the color changed between the original workbook and this version, in words."""
    e = x['evaluation']
    q = x['quality'] or {}
    new = app_result(e)
    old_color = old['color']
    old_rule = old['rule'] or ''
    parts = []
    if e['rule'] == 'missingNutrients':
        parts.append('Faltan ' + ', '.join(NUTRIENT_ES[k] for k in e['missing']) + ': ausente no es cero')
    if e['rule'] == 'addedSugarUnknown':
        parts.append('El azúcar añadido no se conoce y cambia el color')
    if e['rule'] == 'invalidData':
        parts.append('Datos imposibles en USDA: ' + ', '.join(e['problems']))
    if 'nunca peor que amarillo' in old_rule:
        parts.append('Se quitó el mínimo amarillo del grupo')
    if 'siempre amarillo' in old_rule:
        parts.append('Se quitó el amarillo fijo de víveres y granos')
    if old_rule.startswith('Grasa (aceites'):
        parts.append('Se quitó el amarillo fijo de las grasas')
    if old_rule.startswith('Grasa sólida'):
        parts.append('Mantequilla y similares: por su puntuación (grasa saturada), sin color fijo')
    if old_rule == 'Frito: nunca mejor que naranja' and q.get('preparation') != 'deepFried':
        parts.append('Frito en sartén o sin grasa añadida: sin tope de frito')
    if e['rule'] == 'deepFriedCap' and 'Frito' not in old_rule:
        parts.append('Frito en abundante aceite: tope naranja')
    if e['rule'] == 'drinkCap' and 'Bebida' not in old_rule:
        parts.append('Bebida o jugo: tope naranja (grupo y formato separados)')
    if old_rule.startswith('Bebida con calorías') and e['rule'] != 'drinkCap':
        parts.append('Ya no lleva el tope de bebidas (leche o bebida vegetal: por su grupo)')
    if e['rule'] == 'alcohol' and old_color != 'Rojo':
        parts.append('Alcohol por su contenido')
    if old_rule == 'Alcohol: rojo' and e['rule'] != 'alcohol':
        parts.append('No tiene alcohol según su contenido (antes se decidía por el nombre)')
    if e['rule'] == 'proteinCut' and 'verde desde 15' not in old_rule:
        parts.append('Verde por el corte de proteínas')
    if 'verde desde 15' in old_rule and e['rule'] != 'proteinCut' and new != 'Verde':
        parts.append('Ya no aplica el corte de proteínas (no es proteína ni lácteo, o su puntuación ya no llega)')
    if old_color == 'Sin color' and new in LIGHT_FILL:
        if x['values']['sugar'] is None and q.get('addedSugar') == 'none':
            parts.append('Ya no hace falta el dato de azúcares: su azúcar no es añadido. El motivo anterior («sin registro USDA») era erróneo: tiene ID de USDA y le faltaba el dato de azúcares')
        else:
            parts.append('Ahora tiene todos los datos que necesita')
    old_group = old.get('group')
    new_group = GROUP.get(q.get('group'), '—')
    if old_group and old_group != new_group and not (old_group == 'Bebida' and new_group == 'Bebida'):
        parts.append(f'Grupo: {old_group} → {new_group}')
    if not parts:
        if old_color == new or (old_color == 'Sin color' and new.startswith('Sin color')):
            return 'Sin cambio de color'
        parts.append('Puntuación recalculada con el azúcar añadido en rango (antes se restaban los azúcares totales)')
    return '; '.join(parts)


def changes_sheet(wb, rows, original):
    ws = wb.create_sheet('6. Cambios')
    section(ws, 1, 'CAMBIOS — cada ID con su resultado anterior (archivo original), el nuevo (esta versión) y el motivo', 8)
    header(ws, 2, ['ID', 'Lista', 'Alimento', 'Resultado anterior', 'Resultado nuevo', '¿Cambió?', 'Regla nueva', 'Motivo'])
    old_by_id = {o['id']: o for lst in original.values() for o in lst}
    r = 3
    for x in rows:
        old = old_by_id[x['id']]
        new = app_result(x['evaluation'])
        changed = not (old['color'] == new or (old['color'] == 'Sin color' and new.startswith('Sin color')))
        for j, v in enumerate((x['id'], 'App' if x['list'] == 'app' else 'General', x['name'], old['color'], new, 'Sí' if changed else 'No',
                               RULE[x['evaluation']['rule']], change_reason(x, old)), 1):
            put(ws, r, j, v)
        r += 1
    for col in ('D', 'E'):
        for word, fill in LIGHT_FILL.items():
            ws.conditional_formatting.add(f'{col}3:{col}{r - 1}', FormulaRule(formula=[f'{col}3="{word}"'], fill=PatternFill('solid', fgColor=fill)))
    for col, wd in zip('ABCDEFGH', (16, 10, 36, 14, 26, 10, 30, 70)):
        ws.column_dimensions[col].width = wd
    ws.freeze_panes = 'C3'
    ws.auto_filter.ref = f'A2:H{r - 1}'


SOURCES = [
    ('S1', 'Drewnowski A. y Fulgoni V. L., índice Nutrient Rich Foods (NRF9.3) y su validación', 'https://pubmed.ncbi.nlm.nih.gov/19549759/ y https://pubmed.ncbi.nlm.nih.gov/20368382/', 'Fórmula de la puntuación (R1).'),
    ('S2', 'FDA, valores diarios de la etiqueta nutricional', 'https://www.fda.gov/food/nutrition-facts-label/daily-value-nutrition-and-supplement-facts-labels', 'Valores diarios; 50 g es el valor diario de azúcares AÑADIDOS (R2).'),
    ('S3', 'OMS, alimentación sana (azúcares libres)', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet', 'Azúcares libres, incluidos los de jugos (caso del jugo).'),
    ('S4', 'USDA FoodData Central, documentación de Foundation, SR Legacy y FNDDS', 'https://fdc.nal.usda.gov/', 'Unidades por 100 g, IDs y conjuntos de datos.'),
    ('S5', 'Dietary Guidelines for Americans 2025–2030', 'https://cdn.realfood.gov/DGA.pdf', 'Orden de los grupos del Plato Come Feliz.'),
    ('S6', 'OMS, alcohol', 'https://www.who.int/news-room/fact-sheets/detail/alcohol', 'Mensaje propio del alcohol (R10).'),
]


def sources_sheet(wb):
    ws = wb.create_sheet('7. Fuentes')
    section(ws, 1, 'FUENTES — ninguna se pudo abrir desde el entorno de trabajo (acceso bloqueado): todas están A VERIFICAR antes de citarlas', 5)
    header(ws, 2, ['#', 'Fuente', 'Dirección', 'Para qué se usa', 'Estado'])
    for i, (a, b, c, d) in enumerate(SOURCES, start=3):
        for j, v in enumerate((a, b, c, d, 'A VERIFICAR'), 1):
            put(ws, i, j, v, bold=(j == 1))
    for col, wd in zip('ABCDE', (6, 46, 52, 44, 16)):
        ws.column_dimensions[col].width = wd


def recipes_sheet(wb):
    ws = wb.create_sheet('8. Plantilla de recetas')
    section(ws, 1, 'PLANTILLA PARA RECETAS DOMINICANAS — vacía a propósito: no se inventan recetas. Una fila por ingrediente.', 13)
    header(ws, 2, ['Receta', 'Versión y fecha', 'Fuente de la receta', 'Ingrediente', 'ID del alimento (USDA o de la app)', 'Peso crudo comestible (g)',
                   'Agua añadida (g)', 'Aceite añadido (g)', 'Sal añadida (g)', 'Peso cocido total de la receta (g)', 'Porciones', 'Factor de retención (fuente)', 'Notas'])
    for r in range(3, 23):
        for c in range(1, 14):
            put(ws, r, c, None, fill=INPUT)
    validation(ws, 'F3:K22', 'decimal', '0', '100000', 'between', error='Escriba un número desde 0, en gramos (o porciones en la columna K).')
    put(ws, 24, 1, 'Cómo se usa en la app: una receta se reparte en el plato entre sus ingredientes según su peso crudo, sin el agua ni otros líquidos (que ya están en el peso cocido), para no contarlos dos veces. El peso cocido cambia los gramos de una porción, no el reparto. Los factores de retención de nutrientes aún no se aplican (pendiente).')
    ws.merge_cells('A24:M24')
    ws.row_dimensions[24].height = 48
    for i, wd in enumerate((22, 14, 22, 22, 18, 12, 10, 10, 10, 14, 10, 18, 26), 1):
        ws.column_dimensions[get_column_letter(i)].width = wd


# ---------- Verification after recalculation ----------
def verify(xlsx_path, motor_path):
    """With the current cut points, every formula must give the engine's score and color."""
    data = json.load(open(motor_path, encoding='utf-8'))
    wb = load_workbook(xlsx_path, data_only=True)
    problems = []
    checked = Counter()
    for list_key, sheet in (('app', '2. Alimentos de la app (187)'), ('general', '4. Lista general (649 comunes)')):
        ws = wb[sheet]
        rows = [x for x in data['rows'] if x['list'] == list_key]
        for n, x in enumerate(rows):
            r = 3 + n
            e = x['evaluation']
            if ws[f'A{r}'].value != x['id']:
                problems.append((sheet, r, 'id', ws[f'A{r}'].value, x['id']))
                continue
            final = ws[f'{COL["final"]}{r}'].value
            expected = app_result(e)
            if final != expected:
                problems.append((sheet, x['id'], 'color', final, expected))
            if ws[f'{COL["check"]}{r}'].value != 'Coincide':
                problems.append((sheet, x['id'], 'check', ws[f'{COL["check"]}{r}'].value, 'Coincide'))
            if e['scoreRange'] is not None:
                lo, hi = ws[f'{COL["lo"]}{r}'].value, ws[f'{COL["hi"]}{r}'].value
                if not (isinstance(lo, (int, float)) and abs(lo - e['scoreRange'][0]) < 0.051 and isinstance(hi, (int, float)) and abs(hi - e['scoreRange'][1]) < 0.051):
                    problems.append((sheet, x['id'], 'score', (lo, hi), tuple(e['scoreRange'])))
                checked['scores'] += 1
            if e['rule'] == 'missingNutrients':
                missing = ws[f'{COL["missing"]}{r}'].value or ''
                want = ', '.join(NUTRIENT_ES[k] for k in e['missing'])
                if missing != want:
                    problems.append((sheet, x['id'], 'missing', missing, want))
            checked['rows'] += 1
    diag = wb['5. Diagnóstico (no editar)']
    texts = {diag.cell(row=r, column=1).value: diag.cell(row=r, column=2).value for r in range(1, diag.max_row + 1)}
    for key, want in (('Orden de los cortes', 'Correctos'), ('App 187: filas donde simulado ≠ app', 0), ('General 649: filas donde simulado ≠ app', 0),
                      ('App 187: conteo de fórmulas = conteo independiente', 'Coincide'), ('General 649: conteo de fórmulas = conteo independiente', 'Coincide')):
        if texts.get(key) != want:
            problems.append(('diagnóstico', key, texts.get(key), want))
    errors = [(ws.title, c.coordinate, c.value) for ws in wb.worksheets for row in ws.iter_rows() for c in row
              if isinstance(c.value, str) and re.match(r'^#(REF!|DIV/0!|VALUE!|NAME\?|N/A|NUM!|NULL!)', c.value)]
    print({'checked': dict(checked), 'problems': len(problems), 'formula_errors': len(errors)})
    for p in problems[:30]:
        print('  ', p)
    for e in errors[:10]:
        print('  error', e)
    return 1 if problems or errors else 0


# ---------- Proposals: the workbook's column E against the engine's withProposals ----------
CUT_CELLS = {'green': 'E3', 'yellow': 'E4', 'orange': 'E5', 'proteinGreenFrom': 'E6'}


def engine_word(result):
    """'green' or 'status:rule' (motor.json scenarios) in the workbook's words."""
    if result in LIGHT:
        return LIGHT[result]
    return NO_COLOR[result.split(':', 1)[1]]


def write_scenarios(xlsx_path, motor_path, out_dir):
    """One copy of the workbook per scenario, with its proposals typed in column E (plus one with text)."""
    import os
    data = json.load(open(motor_path, encoding='utf-8'))
    os.makedirs(out_dir, exist_ok=True)
    scenarios = list(data['scenarios']) + [{'proposals': {'green': 'cuarenta'}, 'results': None}]
    for n, sc in enumerate(scenarios):
        wb = load_workbook(xlsx_path)
        ws = wb[RULES_SHEET]
        for key, value in sc['proposals'].items():
            ws[CUT_CELLS[key]] = value
        path = os.path.join(out_dir, f'escenario-{n}.xlsx')
        wb.save(path)
        print('→', path, sc['proposals'])


def verify_scenarios(out_dir, motor_path):
    """After recalculation: each scenario's simulated colors must be what the engine gives with those proposals."""
    import os
    data = json.load(open(motor_path, encoding='utf-8'))
    sheet_rows = [x for x in data['rows'] if x['list'] in ('app', 'general')]
    base = [app_result(x['evaluation']) for x in sheet_rows]
    scenarios = list(data['scenarios']) + [{'proposals': {'green': 'cuarenta'}, 'results': None}]
    failures = 0
    for n, sc in enumerate(scenarios):
        wb = load_workbook(os.path.join(out_dir, f'escenario-{n}.xlsx'), data_only=True)
        expected = base if sc['results'] is None else [engine_word(w) for w in sc['results']]
        got = []
        for sheet, key in (('2. Alimentos de la app (187)', 'app'), ('4. Lista general (649 comunes)', 'general')):
            ws = wb[sheet]
            count = sum(1 for x in sheet_rows if x['list'] == key)
            got += [ws[f'{COL["final"]}{3 + i}'].value for i in range(count)]
        diff = [(sheet_rows[i]['id'], got[i], expected[i]) for i in range(len(expected)) if got[i] != expected[i]]
        changed = sum(1 for a, b in zip(expected, base) if a != b)
        state = wb[RULES_SHEET]['B8'].value
        print({'proposals': sc['proposals'], 'cuts': state, 'rows': len(got), 'changed_vs_current': changed, 'mismatches': len(diff)})
        for d in diff[:10]:
            print('   ', d)
        failures += len(diff)
    return 1 if failures else 0


def write_changes_csv(original, motor_path, csv_path):
    """The «6. Cambios» table as CSV (same function as the sheet), for reading without a spreadsheet."""
    import csv
    data = json.load(open(motor_path, encoding='utf-8'))
    old_by_id = {o['id']: o for lst in original.values() for o in lst}
    with open(csv_path, 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f)
        w.writerow(['id', 'lista', 'alimento', 'resultado_anterior', 'resultado_nuevo', 'cambio', 'regla_nueva', 'motivo'])
        for x in data['rows']:
            if x['list'] == 'case':
                continue
            old = old_by_id[x['id']]
            new = app_result(x['evaluation'])
            changed = not (old['color'] == new or (old['color'] == 'Sin color' and new.startswith('Sin color')))
            w.writerow([x['id'], 'app' if x['list'] == 'app' else 'general', x['name'], old['color'], new, 'sí' if changed else 'no',
                        RULE[x['evaluation']['rule']], change_reason(x, old)])
    print('→', csv_path)
