"""Capture expanded reminder controls; local static browser only."""
from __future__ import annotations
import hashlib
from pathlib import Path
from urllib.parse import urlencode
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / 'recordatorios-estados-v8.html'
OUT = HERE / 'renders-recordatorios-v8'


def main() -> None:
    OUT.mkdir(exist_ok=True)
    rows = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
        for width, height in ((390, 844), (320, 700)):
            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=2)
            for panel in ('breakfast', 'water', 'quiet', 'help'):
                for lang in ('es', 'en'):
                    for theme in ('light', 'dark'):
                        page.goto(HTML.as_uri() + '?' + urlencode(dict(state='granted', extra='planned_one', panel=panel, lang=lang, theme=theme, w=width)))
                        page.evaluate('document.fonts.ready')
                        for review in ('top', 'focus', 'middle', 'bottom'):
                            page.locator('#scroll').evaluate('''(e,review)=>{
                              if(review==="bottom") e.scrollTop=e.scrollHeight-e.clientHeight;
                              else if(review==="middle") e.scrollTop=(e.scrollHeight-e.clientHeight)/2;
                              else if(review==="focus"){
                                const editor=document.querySelector(".editor");
                                const anchor=document.querySelector(".how-card") ? document.querySelector(".how") : editor.parentElement.previousElementSibling;
                                e.scrollTop += anchor.getBoundingClientRect().top-e.getBoundingClientRect().top-12;
                              } else e.scrollTop=0;
                            }''', review)
                            name = f'h5-v8-reminders-{panel}-{lang}-{theme}-{width}-{review}.png'
                            path = OUT / name
                            page.screenshot(path=str(path), animations='disabled')
                            with Image.open(path) as im:
                                if im.size != (width * 2, height * 2):
                                    raise RuntimeError((name, im.size))
                            rows.append((hashlib.sha256(path.read_bytes()).hexdigest(), name))
            page.close()
        browser.close()
    manifest = HERE / 'SHA256SUMS-H5-REMINDERS-V8.txt'
    manifest.write_text(''.join(f'{sha}  renders-recordatorios-v8/{name}\n' for sha, name in rows), encoding='utf-8')
    print(f'{len(rows)} PNG at 2x; manifest SHA-256 {hashlib.sha256(manifest.read_bytes()).hexdigest()}')


if __name__ == '__main__':
    main()
