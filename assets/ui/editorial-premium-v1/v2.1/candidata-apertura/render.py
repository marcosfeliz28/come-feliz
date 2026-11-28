from pathlib import Path
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
 for w in (320,390):
  for theme in ('light','dark'):
   page=b.new_page(viewport={'width':w,'height':700 if w==320 else 844},device_scale_factor=2)
   page.goto((base/'preview.html').as_uri()+'?'+urlencode({'w':w,'theme':theme}))
   page.locator('img').evaluate('(el)=>el.decode()')
   page.evaluate('document.fonts.ready')
   assert page.evaluate("document.fonts.check('500 16px Plex')")
   assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
   assert page.locator('img').bounding_box()['width']==(90 if w==320 else 104)
   page.screenshot(path=str(base/f'preview-{theme}-{w}@2x.png'),full_page=True)
   page.close()
 b.close()
