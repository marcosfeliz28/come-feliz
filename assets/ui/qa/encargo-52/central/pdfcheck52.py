# Encargo 52: page size of each PDF and a JPG of its pages, to check nothing is cut. Usage: python -I pdfcheck52.py <run dir> <shots dir>
import json, sys, glob, os
import pypdfium2 as pdfium

run, shots = sys.argv[1], sys.argv[2]
SIZES = {'A4': (595.28, 841.89), 'Letter': (612.0, 792.0)}
out = {}
for f in sorted(glob.glob(os.path.join(run, '*.pdf'))):
    doc = pdfium.PdfDocument(f)
    pages = []
    for i in range(len(doc)):
        w, h = doc[i].get_size()
        name = next((k for k, (a, b) in SIZES.items() if abs(w - a) < 2 and abs(h - b) < 2), 'otro')
        text = doc[i].get_textpage().get_text_range()
        pages.append({'w': round(w, 1), 'h': round(h, 1), 'size': name, 'chars': len(text), 'last': text.strip()[-80:]})
        if i < 3:
            img = doc[i].render(scale=1.2).to_pil().convert('RGB')
            img.save(os.path.join(shots, f"52-pdf-{os.path.basename(f)[:-4]}-p{i + 1}.jpg"), quality=70)
    out[os.path.basename(f)] = {'pages': len(doc), 'sizes': sorted({p['size'] for p in pages}), 'detail': pages}
assert out, 'no PDFs found'
print(json.dumps(out, ensure_ascii=False, indent=1))
