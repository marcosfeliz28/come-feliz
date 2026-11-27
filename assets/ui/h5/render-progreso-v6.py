"""Render editable Progreso V6 candidates, no external generation."""
from __future__ import annotations
import hashlib
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlencode
from PIL import Image

HERE = Path(__file__).resolve().parent
HTML = HERE / 'progreso-correccion-v6.html'
OUT = HERE / 'renders-progreso-v6'
CHROME = Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe')

def main() -> None:
    OUT.mkdir(exist_ok=True)
    rows = []
    for mode in ('standard', 'advanced'):
        for state in ('normal', 'error'):
            for theme in ('light', 'dark'):
                for width in (390, 320):
                    for review in ('top', 'middle', 'bottom'):
                        height = 844 if width == 390 else 700
                        name = f'h5-v6-{mode}-{state}-{theme}-{width}-{review}.png'
                        path = OUT / name
                        path.unlink(missing_ok=True)
                        url = HTML.as_uri() + '?' + urlencode(dict(mode=mode,state=state,theme=theme,w=width,review=review))
                        with tempfile.TemporaryDirectory(prefix='cf-h5-v6-') as profile:
                            result = subprocess.run([str(CHROME), '--headless=new', '--disable-gpu', '--disable-extensions',
                                '--no-first-run', '--no-default-browser-check', f'--user-data-dir={profile}',
                                '--virtual-time-budget=1800', '--hide-scrollbars', '--force-device-scale-factor=2',
                                f'--window-size={width},{height}', f'--screenshot={path}', url],
                                capture_output=True, timeout=35)
                        if result.returncode or not path.exists():
                            raise RuntimeError(f'{name}: {result.stderr[-300:]!r}')
                        with Image.open(path) as im:
                            if im.size != (width*2,height*2): raise RuntimeError(f'{name}: {im.size}')
                        rows.append((hashlib.sha256(path.read_bytes()).hexdigest(),name))
    (HERE/'SHA256SUMS-H5-V6.txt').write_text(''.join(f'{sha}  renders-progreso-v6/{name}\n' for sha,name in rows),encoding='utf-8')
    print(f'{len(rows)} PNG at 2x, 390/320, top/middle/bottom; manifest SHA256 written')

if __name__=='__main__': main()
