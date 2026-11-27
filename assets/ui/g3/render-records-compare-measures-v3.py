"""Render five editable G3 screen candidates and their 320 px review captures."""
from __future__ import annotations
import hashlib
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.parse import urlencode
from PIL import Image

HERE=Path(__file__).resolve().parent
HTML=HERE/'records-compare-measures-v3.html'
OUT=HERE/'renders-records-compare-measures-v3'
CHROME=Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe')
VIEWS=('records','compare','measurements')

def render(view:str,theme:str,width:int,review:str="top")->None:
    height=700 if width==320 else 844
    name=f'g3-v3-{view}-{theme}-{width}{"" if review == "top" else "-"+review}.png'
    target=OUT/name
    target.unlink(missing_ok=True)
    query={'view':view,'theme':theme,'w':width}
    if review != 'top': query['review']=review
    with tempfile.TemporaryDirectory(prefix='cf-g3-v3-') as profile:
        result=subprocess.run([
            str(CHROME),'--headless=new','--disable-gpu','--disable-extensions',
            '--no-first-run','--no-default-browser-check',f'--user-data-dir={profile}',
            '--virtual-time-budget=1600','--hide-scrollbars','--force-device-scale-factor=2',
            f'--window-size={width},{height}',f'--screenshot={target}',
            HTML.as_uri()+'?'+urlencode(query),
        ],capture_output=True,timeout=30)
        deadline=time.monotonic()+5
        while not target.exists() and time.monotonic()<deadline:time.sleep(.1)
        if result.returncode or not target.exists():
            raise RuntimeError(f'Failed {name}: {result.stderr[-300:]!r}')
    with Image.open(target) as image:
        if image.size!=(width*2,height*2):raise RuntimeError(f'Wrong size {name}: {image.size}')

def main()->None:
    OUT.mkdir(exist_ok=True)
    for view in VIEWS:
        for theme in ('light','dark'):
            render(view,theme,390)
            render(view,theme,320)
            render(view,theme,320,'bottom')
            if view=='compare':render(view,theme,320,'middle')
    files=sorted(OUT.glob('g3-v3-*.png'))
    assert len(files)==20,len(files)
    (HERE/'SHA256SUMS-G3-V3.txt').write_text(''.join(
        f'{hashlib.sha256(path.read_bytes()).hexdigest()}  renders-records-compare-measures-v3/{path.name}\n'
        for path in files),encoding='utf-8')
    print('Rendered 20 G3 candidates and review captures')

if __name__=='__main__':main()
