import sqlite3,re,pathlib,json
p=pathlib.Path(__file__).parent
root=pathlib.Path('cf-worker-deploy-20261216/server')
db=sqlite3.connect(':memory:')
for f in sorted((root/'migrations').glob('*.sql')):
 db.executescript(f.read_text(encoding='utf-8-sig'))
a=set(re.findall(r'"(\w+)"',(root/'src/lib/backup.ts').read_text().split('const BACKUP_TABLES = [')[1].split(']')[0]))
e={t[0] for t in db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")}
print(len(a),len(e),len(e-a))
for t in sorted(e-a):
 print(t,','.join(u[1] for u in db.execute('pragma table_info('+t+')'))[:96])
(p/'schema.json').write_text(json.dumps({'included':sorted(a&e),'absent':sorted(a-e),'excluded':sorted(e-a)},indent=2))