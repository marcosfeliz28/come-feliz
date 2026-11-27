"""Capture H5 reminders reference in local Chrome; no permissions or notifications."""
from __future__ import annotations
import hashlib
from pathlib import Path
from urllib.parse import urlencode
from PIL import Image
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
HTML=HERE/'recordatorios-estados-v6.html'
OUT=HERE/'renders-recordatorios-v6'

def main()->None:
    OUT.mkdir(exist_ok=True)
    rows=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',headless=True)
        for width,height in ((390,844),(320,700)):
            page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=2)
            for state in ('web','off','blocked','granted'):
                for lang in ('es','en'):
                    for theme in ('light','dark'):
                        page.goto(HTML.as_uri()+'?'+urlencode(dict(state=state,lang=lang,theme=theme,w=width)))
                        page.evaluate('document.fonts.ready')
                        for review in ('top','middle','bottom'):
                            page.locator('#scroll').evaluate('(e,review)=>{e.scrollTop=review==="bottom"?e.scrollHeight-e.clientHeight:review==="middle"?(e.scrollHeight-e.clientHeight)/2:0}',review)
                            name=f'h5-v6-reminders-{state}-{lang}-{theme}-{width}-{review}.png'
                            path=OUT/name
                            page.screenshot(path=str(path),animations='disabled')
                            with Image.open(path) as im:
                                if im.size!=(width*2,height*2):raise RuntimeError((name,im.size))
                            rows.append((hashlib.sha256(path.read_bytes()).hexdigest(),name))
            page.close()
        browser.close()
    (HERE/'SHA256SUMS-H5-REMINDERS-V6.txt').write_text(''.join(f'{sha}  renders-recordatorios-v6/{name}\n' for sha,name in rows),encoding='utf-8')
    print(f'{len(rows)} PNG at 2x; SHA256 manifest written')

if __name__=='__main__':main()
