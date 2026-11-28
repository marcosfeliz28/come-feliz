"""Verify the fixed evidence bundle; never renders UI or contacts services.
Requires PyMuPDF and Pillow. PDF paths default to the export metadata; use
--pdf80/--pdf5 to point to downloaded private Drive copies on another machine.
"""
from pathlib import Path
from io import BytesIO
import argparse,collections,hashlib,json,re,subprocess
import fitz
from PIL import Image
Q=Path(__file__).resolve().parent
REPO=Q.parents[3]
def read(p):return json.loads((Q/p).read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def git_bytes(commit,path):return subprocess.check_output(['git','show',f'{commit}:{path}'],cwd=REPO)
def verify_image(commit,path,digest,dimensions):
 raw=git_bytes(commit,path)
 assert hashlib.sha256(raw).hexdigest()==digest,path
 with Image.open(BytesIO(raw)) as im:
  im.load();assert list(im.size)==dimensions
  return im.convert('RGB')
def verify_pdf(path,metadata,images,commit):
 assert sha(path)==metadata['sha256']
 d=fitz.open(path);assert len(d)==len(images)
 for page,entry in zip(d,images):
  name,digest=entry
  raw=git_bytes(commit,name)
  assert hashlib.sha256(raw).hexdigest()==digest
  original=Image.open(BytesIO(raw)).convert('RGB')
  ims=page.get_images(full=True);assert len(ims)==1
  pix=fitz.Pixmap(d,ims[0][0])
  assert pix.n==3 and (pix.width,pix.height)==original.size
  assert pix.samples==original.tobytes(),name
  rects=page.get_image_rects(ims[0][0]);assert len(rects)==1
  rect=rects[0];assert page.rect.contains(rect) and abs(rect.width-rect.height)<.01
  assert abs(rect.width-512)<.01
  for block in page.get_text('dict')['blocks']:
   if block['type']!=0:continue
   for line in block['lines']:
    for span in line['spans']:
     assert span['size']>=11.99 and not fitz.Rect(span['bbox']).intersects(rect)
  assert 'Sin aprobación' in page.get_text()
 if len(images)==80:
  toc=d.get_toc();assert len(toc)==88
  assert [v[2] for v in toc if v[0]==1]==list(range(1,81,10))
 d.close()
def verify(pdf80=None,pdf5=None):
 m=read('matriz-80.json');a=read('editorial-80.json');b=read('producto-80.json');r=read('resultado-80.json');author=read('autor-80.json')
 commit=m['sourceCommit']
 assert len(m['images'])==len(a['images'])==len(b['imagenes'])==len(author['images'])==80
 assert len({x['id'] for x in m['images']})==80
 for x in m['images']:
  verify_image(commit,x['gitPath'],x['sha256'],x['dimensions'])
  for rows in [a['images'],b['imagenes'],author['images']]:
   y=next(z for z in rows if z['id']==x['id']);assert y['sha256']==x['sha256']
 assert a['openedCount']==b['archivosAbiertosIndividualmente']==80
 assert not any(x['fotoIndividualApta'] for x in b['imagenes'])
 assert a['verdictCounts']=={'RECHAZAR':80}
 assert b['conteos']=={'PASS':0,'REVISAR':52,'RECHAZAR':28}
 assert r['photographicCounts']=={'PASS':0,'RECHAZAR':80}
 for x in r['reports']:assert sha(Q/x['file'])==x['sha256'],x['file']
 source=read('procedencia-80.json');assert source['summary']['registeredIndividualIds']==81
 assert source['summary']['approvedEnabledIndividualIds']==['spirulina']
 assert source['summary']['individualFilesUnchanged']==160
 assert len({x['sha256'] for x in m['images']})==79
 five=read('reuso-alimentario/matriz-5.json')
 assert len(five['images'])==5
 for x in five['images']:verify_image(commit,x['asset']['path'],x['asset']['sha256'],[1024,1024])
 fa=read('reuso-alimentario/editorial-5.json');fb=read('reuso-alimentario/producto-5.json')
 assert fa['matrixSha256']==fb['matrizSha256']==sha(Q/'reuso-alimentario/matriz-5.json')
 assert fa['count']==5 and len(fb['imagenes'])==5
 assert fa['verdictCounts']=={'PASS':4,'REVISAR':1}
 assert fb['conteos']=={'PASS':3,'REVISAR':2}
 approveDir=REPO/'assets/ui/revision-editorial-2026-11-26/aprobados/sesion-2-62-pantallas-27'
 old=json.loads((approveDir/'manifiesto.json').read_text())
 assert len(old['approvedFiles'])==62
 for x in old['approvedFiles']:assert sha(approveDir/x['approvedFile'])==sha(REPO/x['source'])==x['sha256']
 f=read('validacion-formulario/resultado.json');assert f['result']=='REVISAR' and not f['realScreenMocked'] and not f['realDraftHelperMocked']
 ret=read('validacion-formulario/retest-e6afdec/resultado.json')
 assert ret['sourceCommit']=='e6afdec242768716d3714ae90ee2314f1d277e5b' and ret['fixCommit']=='817e65932d6436c60b5206f520609d3a83fbfe9d'
 assert ret['regressionRun']['passed']==6 and ret['regressionRun']['failed']==0
 assert ret['nativeChangedSuiteRun']['passed']==8 and ret['nativeChangedSuiteRun']['failed']==0
 assert not f['realDataUsed'] and not f['realNetworkCalls'] and not f['appFilesModified']
 raw=read('validacion-formulario/regresion-jest.json')
 assert raw['numPassedTests']==5 and raw['numFailedTests']==1
 raw=read('validacion-formulario/nativas-jest.json');assert raw['numPassedTests']==27 and raw['numFailedTests']==0
 observed=read('validacion-formulario/observaciones-draft-ok.json')['observations']
 row=next(x for x in observed if x['stage']=='B visible/sent, B storage pending, send failed')
 assert row['persistedAnswer']=='QA-A' and row['lastSendAnswer']=='QA-B' and row['savedClaim'] and row['pendingBWrites']==2 and row['confirmedBWrites']==0
 s=read('validacion-suplementos/resultado.json')
 assert s['driver']['final']['passed']==1024 and s['driver']['final']['failed']==0
 assert s['nativeSuites']['passedTests']==90 and s['nativeSuites']['failedTests']==0
 assert s['coverage']['doseTextAssertionsBilingual']==994 and s['coverage']['numericAmountTextsBilingual']==732
 assert s['coverage']['noneTextAssertionsBilingual']==262 and not s['integrity']['changedFiles']
 assert s['integrity']['checkedAfterTests']==1001
 meta80=read('reporte-pdf/metadata.json')
 meta5files=list((Q/'reuso-alimentario').rglob('metadata.json'));assert len(meta5files)==1,meta5files
 meta5=json.loads(meta5files[0].read_text())
 verify_pdf(Path(pdf80 or meta80['file']),meta80,[(x['gitPath'],x['sha256']) for x in m['images']],commit)
 verify_pdf(Path(pdf5 or meta5['file']),meta5,[(x['asset']['path'],x['asset']['sha256']) for x in five['images']],commit)
 missing=[]
 for p in Q.rglob('*.md'):
  for link in re.findall(r'\]\(([^)]+)\)',p.read_text()):
   if '://' in link or link.startswith('#'):continue
   target=(p.parent/link.split('#')[0])
   if not target.exists():missing.append([str(p.relative_to(Q)),link])
 assert not missing,missing
 checked=0
 for line in (Q/'SHA256SUMS.txt').read_text().splitlines():
  h,path=line.split('  ',1);assert sha(Q/path)==h,path;checked+=1
 return {'integrity':'PASS evidence package only','sourceCommit':commit,'originalsInspected':80,'photographicPass':0,'foodCandidates':5,'foodReuseLimitedPass':3,'foodReuseReview':2,'approved62Unchanged':True,'pdfPages':[80,5],'embeddedRgbPlacementsVerified':85,'draftRegression':{'historicalSource':'e2832b5d855a60692af14e2f948c78b3bc53d36d','historicalControlsPassed':5,'historicalCorrectBehaviourRegressionFailed':1,'historicalNativeTestsPassed':27,'currentSource':'e6afdec242768716d3714ae90ee2314f1d277e5b','fixCommit':'817e65932d6436c60b5206f520609d3a83fbfe9d','currentDriverPassed':6,'currentDriverFailed':0,'currentIntakeSuitePassed':8,'currentIntakeSuiteFailed':0},'supplements':{'screenCasesPassed':1024,'nativeTestsPassed':90},'checksumFiles':checked,'localLinksMissing':missing,'limits':'No clinical, owner, device or print approval. Draft acknowledgement fix is verified only by the isolated e6afdec logical regression; physical persistence and mobile device remain unverified.'}
if __name__=='__main__':
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('--pdf80');p.add_argument('--pdf5');args=p.parse_args()
 print(json.dumps(verify(args.pdf80,args.pdf5),ensure_ascii=False,indent=2))
