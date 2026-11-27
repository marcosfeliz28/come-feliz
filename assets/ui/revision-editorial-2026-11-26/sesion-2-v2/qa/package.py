"""Package already reviewed files. This script does not render or approve images."""
from pathlib import Path
from PIL import Image
import datetime, hashlib, html, json

base = Path(__file__).resolve().parents[1]
queue = json.loads((base/'qa/cola-exportacion.json').read_text())
ids = ['coach-light-390'] + [x['id'] for x in queue]
assert len(ids) == len(set(ids))
assert len(ids) == 42
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
passed = lambda value: str(value.get('verdict', '') if isinstance(value, dict) else value).startswith('PASS')
records = []
for id in ids:
    p = base/'qa'/f'{id}-render.json'
    r = json.loads(p.read_text())
    assert r['technical']['verdict'].startswith('PASS'), id
    assert passed(r['designerPass']), id
    assert passed(r['independentPass']), id
    assert passed(r.get('independentProductPass')), id
    assert passed(r['finalReverification']), id
    assert sha(base/r['file']) == r['sha256'], id
    assert (base/'qa'/f'{id}-independent.md').exists(), id
    assert (base/'qa'/f'{id}-product.md').exists(), id
    for review in [base/'qa'/f'{id}-independent.md',base/'qa'/f'{id}-product.md']:
        assert r['sha256'] in review.read_text(), f'{id}: report must identify full SHA'
    records.append({'kind':'screen', **r})
for id in ['proteinas','aminoacidos','vitaminas','minerales','acidos-grasos','rendimiento','plantas','probioticos','otros']:
    r = json.loads((base/'qa'/f'{id}-production.json').read_text())
    assert r['status'] == 'triple-check-complete-candidate', id
    assert (base/r['independentProductReview']).exists(), id
    for f in r['files']:
        p = base/f['file']
        assert sha(p) == f['sha256'] and list(Image.open(p).size) == f['pixels'], str(p)
        assert f['sha256'] in (base/r['independentProductReview']).read_text(), f'{id}: product SHA'
        records.append({'kind':'photo','id':id, **f,'review':r['independentReview'],'productReview':r['independentProductReview'],'status':r['status']})
proofs=[]
proof_ids=['familia-categorias-prueba-vectorial','coach-prueba-vectorial','plan-prueba-vectorial','spirulina-prueba-vectorial','valeriana-prueba-vectorial','formulario-review-prueba-vectorial']
for p in [base/'qa'/f'{piece}-print.json' for piece in proof_ids]:
    r=json.loads(p.read_text())
    assert 'PASS' in str(r.get('finalReverification','')),p.name
    assert r.get('independentPass') and r.get('independentProductPass'),p.name
    assert (base/r['independentPass']).exists() and (base/r['independentProductPass']).exists(),p.name
    assert sha(base/r['file'])==r['sha256'],p.name
    proofs.append(r)
assert len(proofs) == 6, f'Se requieren seis pruebas PDF cerradas, hay {len(proofs)}'
references=[]
for f,role in [('../aprobados/24-coach-hero-consulta.png','Coach: original aprobado previamente; personas ficticias'),('../../../supplements/webp/spirulina.webp','Espirulina: recurso existente ilustrativo, no identifica composición'),('../../../fonts/SourceSerif4-Variable.ttf','Titulares vectoriales'),('../../../fonts/IBMPlexSans-Variable.ttf','Interfaz y datos vectoriales'),('../../../fonts/IBMPlexSans-Italic-Variable.ttf','Binomio científico en cursiva real, versión3.201 OFL'),('../../../fonts/OFL-SourceSerif4.txt','Licencia de Source Serif 4, incluye embedding'),('../../../fonts/OFL-IBMPlexSans.txt','Licencia de IBM Plex Sans, incluye embedding')]:
    p=base/f
    references.append({'file':f,'role':role,'sha256':sha(p),'bytes':p.stat().st_size})
source_files=['index.html','core.js','editorial.css','modules/coach-services.js','modules/forms-chat.js','modules/supplements.js','revision.html','ENTREGA.md','AUTOEVALUACION-V2.md','CONTRATO-MODULOS.md','RECUENTO-Y-ENCARGO.md','PROMPT-POR-PIEZA.md','../../../../.agents/skills/come-feliz-editorial/SKILL.md','../../../AGENTS.md','../../PROMPT_EDITORIAL_MAESTRO.md','../../RECORDATORIO-DIRECCION-Y-CHEQUEO.md']
sources=[{'file':f,'sha256':sha(base/f),'bytes':(base/f).stat().st_size} for f in source_files]
manifest={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'status':'candidates-awaiting-Marcos','repository':'marcosfeliz28/come-feliz','branch':'chatgpt/visual','sourceSnapshot':'191584d23a8a4dacf452bc7c91c1018ea431641b','counts':{'screens':len(ids),'categoryPhotoFiles':27,'acceptedNewCategoryOriginals':8,'reusedCategoryOriginals':1,'reusedExistingEditorialPhotos':2,'imageGenerationCalls':11,'rejectedPhotoAttempts':3,'externalCreditToolCalls':0,'printProofs':len(proofs)},'files':records,'references':references,'sources':sources,'printProofs':proofs,'notCertified':['clinical validation','native app integration','physical device','physical print / CMYK / journal acceptance']}
(base/'manifiesto.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
allfiles = sorted({r['file'] for r in records}|{r['file'] for r in proofs}|{r['file'] for r in references}|{r['file'] for r in sources})
(base/'SHA256SUMS.txt').write_text(''.join(f'{sha(base/f)}  {f}\n' for f in allfiles))
names={'coach':'Coach','servicios':'Servicios','reto':'Reto','plan':'Plan personalizado','elegibilidad':'Requisitos','formulario':'Formulario','seguimiento':'Seguimiento','chat':'Chat','categorias':'Categorías','spirulina':'Espirulina','valeriana':'Valeriana'}
state_names={'ready':'contenido','empty':'vacío','loading':'carga','send_error':'error al enviar','load_error':'error al cargar','off':'no disponible'}
photo_names={'proteinas':'Proteínas','aminoacidos':'Aminoácidos','vitaminas':'Vitaminas','minerales':'Minerales','acidos-grasos':'Ácidos grasos','rendimiento':'Rendimiento','plantas':'Plantas','probioticos':'Probióticos','otros':'Otros'}
esc=html.escape
cards=[]
screens=[r for r in records if r['kind']=='screen']
for i in range(0,len(screens),7):
    group=screens[i:i+7]
    body=''
    for r in group:
        s=r['spec']; state=state_names.get(s.get('state','ready'),s.get('state','ready'))
        if s.get('stage')=='review': state='revisión de respuestas'+(' · '+state if s.get('state','ready')!='ready' else '')
        if s.get('params',{}).get('textScale')==2: state+=' · texto 200 %'
        if s.get('scroll')=='end': state+=' · sección inferior'
        label=f"{names[s['page']]} · {'claro' if s.get('theme','light')=='light' else 'oscuro'} · {s.get('lang','es').upper()} · {s.get('width',390)} px · {state}"
        body+=f'<article><a href="{esc(r["file"])}"><img loading="lazy" src="{esc(r["file"])}" alt="{esc(label)}"></a><h3>{esc(label)}</h3><p>{esc(r["id"])}</p><a class="hd" href="{esc(r["file"])}">Abrir HD</a> · <a href="qa/{esc(r["id"])}-independent.md">Editorial</a> · <a href="qa/{esc(r["id"])}-product.md">Producto</a><details><summary>SHA-256</summary><code>{r["sha256"]}</code></details></article>'
    cards.append(f'<section><h2>Grupo {i//7+1} · pantallas {i+1}–{i+len(group)}</h2><div class="grid">{body}</div></section>')
photos=''
for r in records:
    if r['kind']=='photo' and r['file'].endswith('-original.png'):
        label=photo_names[r['id']]
        photos+=f'<article><a href="{r["file"]}"><img loading="lazy" src="{r["file"]}" alt="Bodegón representativo de {esc(label)}"></a><h3>{esc(label)}</h3><a class="hd" href="{r["file"]}">Original 1254 px</a> · <a href="{r["review"]}">Editorial</a> · <a href="{r["productReview"]}">Producto</a><details><summary>SHA-256</summary><code>{r["sha256"]}</code></details></article>'
cards.append('<section><h2>Familia fotográfica · nueve originales</h2><p>Formas de presentación representativas; no identifican ingredientes ni cantidades de uso.</p><div class="grid">'+photos+'</div></section>')
prooflinks=''.join(f'<li><a href="{esc(r["file"])}">{esc(r["id"])}</a></li>' for r in proofs)
page='''<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Come Feliz · galería HD · Sesión 2 V2</title><style>@font-face{font-family:Plex;src:url('../../../fonts/IBMPlexSans-Variable.ttf')}@font-face{font-family:Source;src:url('../../../fonts/SourceSerif4-Variable.ttf')}*{box-sizing:border-box}body{margin:0;background:#f7f5f1;color:#183e33;font:16px/1.5 Plex,Arial,sans-serif}main{max-width:1440px;margin:auto;padding:28px 20px}h1,h2,h3{font-family:Source,Georgia,serif;line-height:1.2}h1{font-size:36px}h2{font-size:28px;margin-top:44px}h3{font-size:21px}a{color:inherit;text-underline-offset:4px;min-height:48px;display:inline-flex;align-items:center}a:focus-visible,summary:focus-visible{outline:3px solid #b74426;outline-offset:3px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:30px 22px}article{min-width:0;border-top:1px solid #827564;padding-top:16px}article>a:first-child{display:block;max-width:390px;margin:auto}img{display:block;width:100%;height:auto;border-radius:12px}p{max-width:900px}code{overflow-wrap:anywhere;font-size:16px}summary{min-height:48px;display:flex;align-items:center;cursor:pointer}.hd{font-weight:600}nav{display:flex;flex-wrap:wrap;gap:20px}.notice{padding-left:15px;border-left:3px solid #b74426}</style><main><h1>Come Feliz · revisión editorial V2</h1><p class="notice">Candidatas para la revisión de Marcos. Triple chequeo de archivo y web; aprobación, integración, teléfono y prueba física de imprenta se registran por separado.</p><nav><a href="revision.html">Prototipo interactivo</a><a href="ENTREGA.md">Informe y límites</a><a href="RECUENTO-Y-ENCARGO.md">Solicitudes</a><a href="../../../../.agents/skills/come-feliz-editorial/SKILL.md">Skill recordatorio</a><a href="manifiesto.json">Manifiesto</a><a href="SHA256SUMS.txt">Hashes</a></nav>'''+''.join(cards)+'<section><h2>Pruebas digitales PDF</h2><p>Texto vectorial y fotografías a tamaño declarado. RGB de Chromium; no equivalen a una prueba física, conversión CMYK o aceptación por una revista.</p><ul>'+prooflinks+'</ul></section></main></html>'
(base/'galeria.html').write_text(page)
print(json.dumps(manifest['counts'],ensure_ascii=False))
