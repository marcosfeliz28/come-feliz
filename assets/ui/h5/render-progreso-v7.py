"""Render H5 V7 editorial candidates as local browser screenshots at 2×."""
from __future__ import annotations

import hashlib
from pathlib import Path
from urllib.parse import urlencode

from PIL import Image
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
HTML = HERE / 'progreso-correccion-v7.html'
OUT = HERE / 'renders-progreso-v7'
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'


def main() -> None:
    OUT.mkdir(exist_ok=True)
    rows: list[tuple[str, str]] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=CHROME, headless=True)
        for lang in ('es', 'en'):
            for mode in ('standard', 'advanced'):
                for state in ('normal', 'error'):
                    for theme in ('light', 'dark'):
                        for width, height in ((390, 844), (320, 700)):
                            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=2)
                            query = urlencode(dict(lang=lang, mode=mode, state=state, theme=theme, w=width))
                            page.goto(HTML.as_uri() + '?' + query)
                            page.evaluate('document.fonts.ready')
                            page.locator('.hero img').evaluate('(img) => new Promise(r => img.complete ? r() : img.onload = r)')
                            reviews = ['top', 'middle', 'links', 'bottom']
                            if width == 320 and state == 'error':
                                reviews.insert(2, 'week')
                            for review in reviews:
                                page.locator('#scroll').evaluate('''(s, pos) => {
                                  const max = s.scrollHeight - s.clientHeight;
                                  if (pos === 'top') s.scrollTop = 0;
                                  else if (pos === 'middle') s.scrollTop = max / 2;
                                  else if (pos === 'bottom') s.scrollTop = max;
                                  else {
                                    const anchor = document.querySelector(pos === 'week' ? '.movement' : '.links');
                                    s.scrollTop += anchor.getBoundingClientRect().top - s.getBoundingClientRect().top - 12;
                                  }
                                }''', review)
                                page.wait_for_timeout(90)
                                name = f'h5-v7-{lang}-{mode}-{state}-{theme}-{width}-{review}.png'
                                path = OUT / name
                                page.screenshot(path=str(path))
                                with Image.open(path) as im:
                                    if im.size != (width * 2, height * 2):
                                        raise RuntimeError(f'{name}: {im.size}')
                                rows.append((hashlib.sha256(path.read_bytes()).hexdigest(), name))
                            page.close()
        browser.close()
    manifest = HERE / 'SHA256SUMS-H5-V7.txt'
    manifest.write_text(''.join(f'{sha}  renders-progreso-v7/{name}\n' for sha, name in rows), encoding='utf-8')
    print(f'{len(rows)} PNG at 2×; manifest SHA-256 {hashlib.sha256(manifest.read_bytes()).hexdigest()}')


if __name__ == '__main__':
    main()
