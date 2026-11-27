from pathlib import Path
import json,hashlib,sys,datetime,re
base=Path(__file__).resolve().parents[1]
repo=base.parents[3]
skill=repo/'.agents/skills/come-feliz-editorial/SKILL.md'
prompt=base/'PROMPT-POR-PIEZA-v2.md'
piece=sys.argv[1]
assert re.fullmatch(r'[a-z0-9-]+',piece)
brief=' '.join(sys.argv[2:])
memory=repo/'assets/ui/RECORDATORIO-DIRECCION-Y-CHEQUEO.md'
master=repo/'assets/ui/PROMPT_EDITORIAL_MAESTRO.md'
read=[(skill,skill.read_text()),(prompt,prompt.read_text()),(memory,memory.read_text()),(master,master.read_text())]
record={'piece':piece,'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'specificBrief':brief,'readBeforeProduction':[{'file':str(f.relative_to(repo)),'sha256':hashlib.sha256(s.encode()).hexdigest(),'characters':len(s)}for f,s in read],'method':'lectura completa automatizada + skill, prompt, recordatorio compartido y maestro completos devueltos al diseñador; dos revisores independientes posteriores','status':'preflight'}
out=base/'qa'/'preflight';out.mkdir(exist_ok=True)
prior=len(list(out.glob(piece+'-*.json')))
(out/f'{piece}-{prior+1:02d}.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
for _,content in read: print(content)
print('\nFICHA ESPECÍFICA:',brief)
print('SKILL LEÍDO:',record['readBeforeProduction'][0])
