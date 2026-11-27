"""Capture real H5 reminder fixture states; 2x static browser controls."""
from __future__ import annotations
import hashlib
from pathlib import Path
from urllib.parse import urlencode
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / 'recordatorios-estados-v7.html'
OUT = HERE / 'renders-recordatorios-v7'


def main() -> None:
    OUT.mkdir(exist_ok=True)
    rows = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe', headless=True)
        for width, height in ((390, 844), (320, 700)):
            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=2)
            for extra in ('planned_one', 'planned_other', 'nothing', 'schedule_error'):
                for lang in ('es', 'en'):
                    for theme in ('light', 'dark'):
                        page.goto(HTML.as_uri() + '?' + urlencode(dict(state='granted', extra=extra, lang=lang, theme=theme, w=width)))
                        page.evaluate('document.fonts.ready')
                        for review in ('top', 'middle', 'bottom'):
                            page.locator('#scroll').evaluate('(e,review)=>{e.scrollTop=review==="bottom"?e.scrollHeight-e.clientHeight:review==="middle"?(e.scrollHeight-e.clientHeight)/2:0}', review)
                            name = f'h5-v7-reminders-{extra}-{lang}-{theme}-{width}-{review}.png'
                            path = OUT / name
                            page.screenshot(path=str(path), animations='disabled')
                            with Image.open(path) as im:
                                if im.size != (width * 2, height * 2):
                                    raise RuntimeError((name, im.size))
                            rows.append((hashlib.sha256(path.read_bytes()).hexdigest(), name))
            page.close()
        browser.close()
    manifest = HERE / 'SHA256SUMS-H5-REMINDERS-V7.txt'
    manifest.write_text(''.join(f'{sha}  renders-recordatorios-v7/{name}\n' for sha, name in rows), encoding='utf-8')
    print(f'{len(rows)} PNG at 2x; manifest SHA-256 {hashlib.sha256(manifest.read_bytes()).hexdigest()}')


if __name__ == '__main__':
    main()
