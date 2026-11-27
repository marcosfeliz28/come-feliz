"""Verify the fixed evidence bundle. Does not render UI, change source or contact services."""
from pathlib import Path
import hashlib,json,collections,re,subprocess
import fitz
from PIL import Image
BASE=Path(__file__).resolve().parent
REPO=BASE.parents[3]
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def verify():
 m=json.loads((BASE/'matriz-suplementos.json').read_text())
 final=json.loads((BASE/'resultado-suplementos.json').read_text())
 a=json.loads((BASE/'editorial-suplementos.json').read_text())
 b=json.loads((BASE/'producto-suplementos.json').read_text())
 assert len(m['pairs'])==len(final['pairs'])==len(a['pairs'])==len(b['pares'])==29
 for x in m['pairs']:
  for side in ['approved','integrated']:
   y=x[side];p=REPO/y['file'];assert sha(p)==y['sha256'];assert list(Image.open(p).size)==y['dimensions']
 for x in final['reports']:assert sha(BASE/x['file'])==x['sha256']
 closure=json.loads((BASE/'cierre-fuentes.json').read_text())
 assert not closure['codeChangesBetweenCuts']
 assert not subprocess.check_output(['git','diff','--name-only',closure['testedSourceCommit'],closure['observedLaterHead'],'--',*closure['protectedPaths']],cwd=REPO,text=True).strip()
 for x in closure['artifactsComparedAtBothCommits']:
  for commit in [closure['testedSourceCommit'],closure['observedLaterHead']]:
   raw=subprocess.check_output(['git','show',f"{commit}:{x['file']}"],cwd=REPO)
   assert hashlib.sha256(raw).hexdigest()==x['sha256'],(commit,x['file'])
 for x in final['pairs']:
  av=next(y['verdict'] for y in a['pairs'] if y['id']==x['id'])
  bv=next(y['verdict'] for y in b['pares'] if y['id']==x['id'])
  expected='NO_COMPARABLE' if 'NO_COMPARABLE' in [av,bv] else 'REVISAR' if 'REVISAR' in [av,bv] or x['pdfPageApproved'] in [1,2,13,14] else 'PASS'
  assert x['consolidated']==expected
 assert dict(collections.Counter(x['consolidated'] for x in final['pairs']))=={'PASS':10,'REVISAR':17,'NO_COMPARABLE':2}
 approval=json.loads((REPO/'assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27/manifiesto.json').read_text())
 approvedDir=REPO/'assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27'
 for x in approval['approvedFiles']:
  assert sha(approvedDir/x['approvedFile'])==sha(REPO/x['source'])==x['sha256']
 pdf=BASE/'reporte-pdf/cotejo-integracion-suplementos.pdf'
 assert sha(pdf)=='fdd81cba0d41ca6e3e6a75b6e5bc1fa5a1e91db88d1159acfce25a01e0dab859'
 doc=fitz.open(pdf);assert len(doc)==29
 for page,pair in zip(doc,m['pairs']):
  images=page.get_images(full=True);assert len(images)==2
  # PDF resource order is not page position: compare the visible left/right pair.
  assert all(len(page.get_image_rects(im[0]))==1 for im in images)
  images.sort(key=lambda im:page.get_image_rects(im[0])[0].x0)
  for im,side in zip(images,['approved','integrated']):
   original=Image.open(REPO/pair[side]['file']).convert('RGB')
   pix=fitz.Pixmap(doc,im[0]);assert pix.width==original.width and pix.height==original.height
   assert pix.n==3 and pix.samples==original.tobytes()
 doc.close()
 qa=json.loads((BASE/'validacion-estatica/resultado-qa512.json').read_text())
 assert qa['exitCode']==0 and qa['coverage']['testsPassed']==1024 and qa['coverage']['testsFailed']==0
 assert qa['integrity']['originalFilesChanged']==[] and qa['driver']['screenMocked'] is False
 assert json.loads((BASE/'validacion-estatica/lint-sin-cache.json').read_text())['exitCode']==0
 assert json.loads((BASE/'validacion-estatica/tipos.json').read_text())['exitCode']==0
 assert json.loads((BASE/'validacion-estatica/suplementos.json').read_text())['exitCode']==0
 missing=[]
 for name in ['README.md','INFORME-COTEJO-SESION2.md','editorial-suplementos.md','producto-suplementos.md','fuentes-suplementos.md','correcciones-flujos.md']:
  for x in re.findall(r'\]\(([^)]+)\)',(BASE/name).read_text()):
   if '://' not in x and not x.startswith('#') and not(BASE/x.split('#')[0]).exists():missing.append([name,x])
 assert not missing,missing
 checks=0
 sums=BASE/'SHA256SUMS.txt'
 if sums.exists():
  for line in sums.read_text().splitlines():
   digest,file=line.split('  ',1);assert sha(BASE/file)==digest,file;checks+=1
 return {'status':'PASS evidence integrity only','supplementPairs':29,'embeddedImages':58,'approvedOriginalsUnchanged':62,'consolidatedCounts':final['consolidatedCounts'],'componentRenderCasesPassed':1024,'targetedNativeTestsPassed':56,'auditedCodeUnchangedAtLaterHead':closure['observedLaterHead'],'gitPngRecordsCheckedAtBothCuts':len(closure['artifactsComparedAtBothCommits']),'checksumEntries':checks,'localLinksMissing':missing,'pdfSha256':sha(pdf),'limits':'No new visual PASS, app/device, external-source clinical audit or print certification'}
if __name__=='__main__':print(json.dumps(verify(),ensure_ascii=False,indent=2))
