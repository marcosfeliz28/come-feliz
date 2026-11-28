"""One private shader-only finish test on the exact installed atlas geometry.

This writes temporary HTML/PNG under v2/private/. It never edits assets/atlas.
The images are not deliverables unless a separate editorial review passes.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright
import hashlib
import json
import re

root = Path(__file__).resolve().parents[4]
here = Path(__file__).resolve().parent
private = here / "private"
private.mkdir(exist_ok=True)
source = root / "assets/atlas/atlas.html"
atlas = source.read_text(encoding="utf-8")
meta_before = re.search(r'<script type="application/json" id="meta">(.*?)</script>', atlas).group(1)
replacements = {
    "float diffuse=max(dot(n,normalize(vec3(-.43,.63,1.))),0.);": "float diffuse=max(dot(n,normalize(vec3(-.55,.75,.82))),0.);",
    "float fill=max(dot(n,normalize(vec3(.72,.27,-.55))),0.);": "float fill=max(dot(n,normalize(vec3(.65,.35,-.45))),0.);",
    "float rim=pow(1.-abs(n.z),2.0);": "float rim=pow(1.-abs(n.z),2.6);",
    "float spec=pow(max(dot(n,normalize(vec3(-.16,.24,1.))),0.),27.);": "float spec=pow(max(dot(n,normalize(vec3(-.16,.24,1.))),0.),38.);",
    "54.*lateral": "38.*lateral",
    "15.*lateral": "11.*lateral",
    "base=mix(base*.83,base*1.13,coarse*.34+grain*.59);": "base=mix(base*.90,base*1.08,coarse*.25+grain*.43);",
    "base+=vec3(.035,.011,.012)": "base+=vec3(.025,.010,.011)",
    "base=mix(base,vec3(.119,.278,.193),waist*.76)+.015*fabric;": "base=mix(base,vec3(.119,.278,.193),waist*.76)+.028*fabric;",
    "float shade=.54+.39*diffuse+.115*fill;": "float shade=.58+.35*diffuse+.13*fill;",
    "(rim*.18+spec*.23)": "(rim*.11+spec*.11)",
}
for old, new in replacements.items():
    count = atlas.count(old)
    assert count == 1, (old, count)
    atlas = atlas.replace(old, new)
meta_after = re.search(r'<script type="application/json" id="meta">(.*?)</script>', atlas).group(1)
assert meta_before == meta_after
assert json.loads(meta_before)["sha256"] == "7d3c3c8a427fd32cfd1d544acb5b786ac50a899b6da38ea63743849a3cacee7e"
(private / "atlas-finish-preview.html").write_text(atlas, encoding="utf-8")
screen = (here / "entrenar-v2.html").read_text(encoding="utf-8")
screen = screen.replace('src="../../../atlas/atlas.html"', 'src="private/atlas-finish-preview.html"')
(here / "private-finish.html").write_text(screen, encoding="utf-8")

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=r"C:\Program Files\Google\Chrome\Application\chrome.exe",
            args=["--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader"],
        )
        page = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
        page.goto(f"http://127.0.0.1:{server.server_port}/assets/ui/editorial-premium-v1/v2/private-finish.html?w=390&lang=es&theme=dark")
        frame = page.frame_locator("#atlas")
        frame.locator("body[data-atlas='ready']").wait_for(timeout=15000)
        page.wait_for_timeout(600)
        page.locator("#scroll").evaluate("el => el.scrollTop = 430")
        page.screenshot(path=str(private / "finish-dark-back@2x.png"))
        browser.close()
finally:
    server.shutdown()
print("installed_atlas_sha256", hashlib.sha256(source.read_bytes()).hexdigest())
print("geometry_meta_sha256", json.loads(meta_after)["sha256"])
print("preview_html_sha256", hashlib.sha256((private / "atlas-finish-preview.html").read_bytes()).hexdigest())
