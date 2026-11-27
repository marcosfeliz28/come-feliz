from pathlib import Path
from PIL import Image
import sys,shutil,json,hashlib,datetime
base=Path(__file__).resolve().parents[1];key=sys.argv[1];source=Path(sys.argv[2]);target=base/'art'/(key+'-original.png');shutil.copyfile(source,target)
im=Image.open(target).convert('RGB');width,height=im.size; assert width==height
items=[]
for size in [1024,384]:
 p=base/'art'/f'{key}-{size}.webp';im.resize((size,size),Image.Resampling.LANCZOS).save(p,quality=92,method=6)
for p in [target,base/'art'/f'{key}-1024.webp',base/'art'/f'{key}-384.webp']:
 x=Image.open(p);items.append({'file':str(p.relative_to(base)),'pixels':x.size,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
r={'id':key,'sourceGenerated':str(source),'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'tool':'Imagen de ChatGPT','externalCreditCalls':0,'status':'candidate-awaiting-independent-review','firstDesignerPass':'composición, objetos, material/luz y ausencia de texto/marca inspeccionados por el diseñador en original; original archivado intacto','files':items}
(base/'qa'/f'{key}-production.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n');print(json.dumps(r,ensure_ascii=False))
