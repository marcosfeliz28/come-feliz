# Side by side: ChatGPT's PNG (left, cropped to its content) and the app capture (right). Usage: python3 comparar.py <dir with ChatGPT PNGs>
import sys, os
from PIL import Image, ImageChops
src = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
pairs = [('data-light-390', 'datos-es-390-claro'), ('data-dark-320', 'datos-es-320-oscuro'), ('empty-light-320', 'vacio-es-320-claro'),
         ('sin-numeros-light-390', 'sin-numeros-es-390-claro'), ('sin-numeros-vacio-dark-390', 'sin-numeros-vacio-es-390-oscuro'),
         ('datos-letra-grande-light-320', 'datos-es-320-claro-letra-grande')]
for a, b in pairs:
    left = Image.open(os.path.join(src, f'tu-dia-{a}@2x.png')).convert('RGB')
    bg = Image.new('RGB', left.size, left.getpixel((2, left.size[1] - 2)))
    box = ImageChops.difference(left, bg).getbbox()
    left = left.crop((0, 0, left.size[0], min(left.size[1], box[3] + 60)))
    right = Image.open(os.path.join(here, f'hoy-tudia-{b}.png')).convert('RGB')
    h = max(left.size[1], right.size[1]); w = left.size[0] + right.size[0] + 40
    im = Image.new('RGB', (w, h), (128, 128, 128)); im.paste(left, (0, 0)); im.paste(right, (left.size[0] + 40, 0))
    out = os.path.join(here, f'comparacion-{a}.jpg'); im.save(out, quality=82)
    print(out, os.path.getsize(out) // 1024, 'KB')
