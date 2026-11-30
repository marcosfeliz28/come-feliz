from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageEnhance


ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
FONTS = ROOT / "assets" / "fonts"
SERIF = FONTS / "SourceSerif4-Variable.ttf"
SANS = FONTS / "IBMPlexSans-Variable.ttf"

CREAM = "#F7F2E8"
CREAM_2 = "#EFE3CC"
FOREST = "#183E33"
DARK = "#10201B"
TERRACOTTA = "#B74426"
SALMON = "#E87A5C"
MUTED = "#59645E"
GOLD = "#C8A56A"

PHOTO_WALK = ROOT / "assets/ui/revision-editorial-2026-11-26/aprobados/06-caminata.png"
PHOTO_FOOD = ROOT / "assets/ui/revision-editorial-2026-11-26/aprobados/07-plato-dominicano.png"
PHOTO_RUN = ROOT / "assets/ui/revision-editorial-2026-11-26/aprobados/08-carrera.png"
SCREEN_HOY = ROOT / "assets/ui/revision-editorial-2026-11-26/aprobados/01-hoy-claro.png"
SCREEN_PROGRESS = ROOT / "assets/ui/revision-editorial-2026-11-26/03-progreso-oscuro.png"
LOGO = ROOT / "assets/ui/marca-v3/produccion-C/C-cf-tenedor-1024.png"


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    # D1 is authored at @2x; these legacy physical sizes were below 16 dp.
    if size in {22, 28, 30}:
        size = 32
    return ImageFont.truetype(str(path), size=size)


def cover(im: Image.Image, size: tuple[int, int], anchor=(0.5, 0.5)) -> Image.Image:
    im = im.convert("RGB")
    w, h = size
    scale = max(w / im.width, h / im.height)
    rs = im.resize((round(im.width * scale), round(im.height * scale)), Image.Resampling.LANCZOS)
    x = round((rs.width - w) * anchor[0])
    y = round((rs.height - h) * anchor[1])
    return rs.crop((x, y, x + w, y + h))


def contain(im: Image.Image, size: tuple[int, int]) -> Image.Image:
    im = im.copy()
    im.thumbnail(size, Image.Resampling.LANCZOS)
    return im


def round_mask(size: tuple[int, int], radius: int) -> Image.Image:
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    return mask


def paste_round(dst: Image.Image, src: Image.Image, box: tuple[int, int, int, int], radius: int, anchor=(0.5, 0.5)):
    x0, y0, x1, y1 = box
    img = cover(src, (x1 - x0, y1 - y0), anchor)
    dst.paste(img, (x0, y0), round_mask(img.size, radius))


def shadow_round(dst: Image.Image, box: tuple[int, int, int, int], radius: int, blur: int, offset: tuple[int, int], fill=(0, 0, 0, 70)):
    x0, y0, x1, y1 = box
    layer = Image.new("RGBA", dst.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    dx, dy = offset
    d.rounded_rectangle((x0 + dx, y0 + dy, x1 + dx, y1 + dy), radius=radius, fill=fill)
    dst.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))


def draw_text(draw, xy, text, fnt, fill, max_width=None, spacing=4):
    if not max_width:
        draw.text(xy, text, font=fnt, fill=fill)
        return
    words = text.split()
    lines, line = [], ""
    for word in words:
        test = (line + " " + word).strip()
        if draw.textlength(test, font=fnt) <= max_width:
            line = test
        else:
            if line:
                lines.append(line)
            line = word
    if line:
        lines.append(line)
    x, y = xy
    for ln in lines:
        draw.text((x, y), ln, font=fnt, fill=fill)
        y += fnt.size + spacing
    return y


def add_logo(dst: Image.Image, xy: tuple[int, int], size: int, label=False, light=False):
    mark = Image.open(LOGO).convert("RGBA")
    mark = contain(mark, (size, size))
    dst.alpha_composite(mark, xy)
    if label:
        d = ImageDraw.Draw(dst)
        label_size = max(round(size * 0.38), 32 if size >= 60 else 16)
        d.text((xy[0] + size + 14, xy[1] + size * 0.24), "Come Feliz", font=font(SERIF, label_size), fill=CREAM if light else FOREST)


def build_d1(dark: bool = False, output_name: str = "D1-bienvenida-390x844@2x.png"):
    W, H = 780, 1688
    bg = DARK if dark else CREAM
    ink = CREAM if dark else FOREST
    muted = "#BAC8BF" if dark else MUTED
    card = "#192C25" if dark else "#FFFCF7"
    border = "#486154" if dark else "#D9CBB8"
    c = Image.new("RGBA", (W, H), bg)
    d = ImageDraw.Draw(c)
    add_logo(c, (42, 30), 62, label=True, light=dark)

    hero_box = (38, 122, 742, 690)
    shadow_round(c, hero_box, 40, 20, (0, 14), (18, 32, 27, 48))
    walk = Image.open(PHOTO_WALK)
    paste_round(c, walk, hero_box, 40, anchor=(0.58, 0.53))
    # restrained photographic caption band
    shade = Image.new("RGBA", (hero_box[2]-hero_box[0], 122), (16, 32, 27, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(122):
        a = int(155 * (y / 121) ** 1.5)
        sd.line((0, y, shade.width, y), fill=(16, 32, 27, a))
    c.alpha_composite(shade, (hero_box[0], hero_box[3]-122))
    d.text((66, 626), "BIENESTAR HECHO PARA TU RITMO", font=font(SANS, 28), fill=CREAM)

    d.text((42, 744), "Tu punto de partida", font=font(SANS, 22), fill=SALMON if dark else TERRACOTTA)
    draw_text(d, (42, 785), "Come bien.\nEntrena mejor.", font(SERIF, 67), ink)
    draw_text(d, (42, 936), "Nutrición, entrenamiento y motivación en un solo lugar.", font(SANS, 30), muted, max_width=696, spacing=2)
    d.text((42, 1012), "¿Qué quieres hacer?", font=font(SERIF, 39), fill=ink)

    def option(y, photo, title, sub, anchor):
        box = (42, y, 738, y + 174)
        shadow_round(c, box, 30, 12, (0, 8), (24, 62, 51, 34))
        d.rounded_rectangle(box, radius=30, fill=card, outline=border, width=2)
        paste_round(c, Image.open(photo), (60, y+18, 198, y+156), 26, anchor=anchor)
        d.text((226, y+34), title, font=font(SANS, 32), fill=ink)
        d.text((226, y+91), sub, font=font(SANS, 30), fill=muted)
        d.ellipse((670, y+65, 706, y+101), outline=ink, width=3)

    option(1076, PHOTO_RUN, "Plan con Marcos", "Entrenamiento guiado a tu medida.", (0.52, 0.46))
    option(1270, PHOTO_FOOD, "Registrar mi nutrición", "Comidas y macros del día.", (0.48, 0.52))
    btn = (42, 1478, 738, 1580)
    shadow_round(c, btn, 27, 10, (0, 9), (12, 37, 30, 60))
    d.rounded_rectangle(btn, radius=27, fill=TERRACOTTA if dark else FOREST)
    label = "Empezar"
    fw = d.textlength(label, font=font(SANS, 32))
    d.text(((W-fw)/2, 1508), label, font=font(SANS, 32), fill=CREAM)
    d.text((42, 1618), "Elige una opción. Podrás cambiarla en Ajustes.", font=font(SANS, 30), fill=muted)
    c.convert("RGB").save(OUT / output_name, quality=96)


def build_d1_preview(dark: bool, output_name: str):
    """Responsive 320 x 700 evidence; keeps text and targets at mobile size."""
    W, H = 320, 700
    bg = DARK if dark else CREAM
    ink = CREAM if dark else FOREST
    muted = "#BAC8BF" if dark else MUTED
    card = "#192C25" if dark else "#FFFCF7"
    border = "#486154" if dark else "#D9CBB8"
    c = Image.new("RGBA", (W, H), bg)
    d = ImageDraw.Draw(c)
    add_logo(c, (16, 10), 34, label=True, light=dark)

    hero_box = (14, 58, 306, 258)
    shadow_round(c, hero_box, 20, 8, (0, 6), (18, 32, 27, 46))
    paste_round(c, Image.open(PHOTO_WALK), hero_box, 20, anchor=(0.58, 0.53))
    shade = Image.new("RGBA", (292, 48), (16, 32, 27, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(48):
        sd.line((0, y, 292, y), fill=(16, 32, 27, int(160 * (y / 47) ** 1.4)))
    c.alpha_composite(shade, (14, 210))
    d.text((24, 232), "BIENESTAR HECHO PARA TU RITMO", font=font(SANS, 16), fill=CREAM)

    d.text((16, 277), "Tu punto de partida", font=font(SANS, 16), fill=SALMON if dark else TERRACOTTA)
    draw_text(d, (16, 300), "Come bien.\nEntrena mejor.", font(SERIF, 29), ink, spacing=-2)
    d.text((16, 369), "Nutrición, entrenamiento y motivación.", font=font(SANS, 16), fill=muted)
    d.text((16, 397), "¿Qué quieres hacer?", font=font(SERIF, 23), fill=ink)

    def option(y, photo, title, sub, anchor):
        box = (16, y, 304, y + 78)
        shadow_round(c, box, 17, 6, (0, 4), (12, 37, 30, 34))
        d.rounded_rectangle(box, radius=17, fill=card, outline=border, width=1)
        paste_round(c, Image.open(photo), (24, y + 10, 82, y + 68), 12, anchor=anchor)
        d.text((94, y + 13), title, font=font(SANS, 17), fill=ink)
        d.text((94, y + 40), sub, font=font(SANS, 16), fill=muted)
        d.ellipse((278, y + 27, 298, y + 47), outline=ink, width=2)

    option(429, PHOTO_RUN, "Plan con Marcos", "Entrenamiento guiado.", (0.52, 0.46))
    option(515, PHOTO_FOOD, "Registrar mi nutrición", "Comidas y macros.", (0.48, 0.52))
    btn = (16, 605, 304, 653)
    shadow_round(c, btn, 15, 6, (0, 5), (12, 37, 30, 55))
    d.rounded_rectangle(btn, radius=15, fill=TERRACOTTA if dark else FOREST)
    label_font = font(SANS, 18)
    label = "Empezar"
    d.text(((W - d.textlength(label, font=label_font)) / 2, 617), label, font=label_font, fill=CREAM)
    draw_text(d, (16, 661), "Elige una opción. Podrás cambiarla en Ajustes.", font(SANS, 16), muted, max_width=288, spacing=-2)
    c.convert("RGB").save(OUT / output_name, quality=96)


def build_d2():
    W, H = 1290, 2796
    walk = cover(Image.open(PHOTO_WALK), (W, H), anchor=(0.58, 0.50))
    walk = ImageEnhance.Contrast(walk).enhance(1.02)
    c = walk.convert("RGBA")
    # deep editorial vignette and bottom reading field
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(H):
        t = y / (H - 1)
        a = int(12 + 210 * max(0, (t - 0.47) / 0.53) ** 1.7)
        sd.line((0, y, W, y), fill=(9, 28, 23, a))
    c.alpha_composite(shade)
    # Stable tonal support keeps the wordmark readable over the bright sky.
    plate = Image.new("RGBA", (410, 160), (9, 28, 23, 0))
    pd = ImageDraw.Draw(plate)
    pd.rounded_rectangle((0, 0, 409, 159), radius=46, fill=(9, 28, 23, 174), outline=(247, 242, 232, 78), width=2)
    c.alpha_composite(plate, (48, 46))
    add_logo(c, (72, 72), 108, label=True, light=True)
    d = ImageDraw.Draw(c)
    d.text((78, 2200), "COME FELIZ", font=font(SANS, 38), fill=SALMON)
    draw_text(d, (78, 2270), "Tu bienestar,\nen movimiento.", font(SERIF, 114), CREAM)
    d.text((82, 2555), "Nutrición · entrenamiento · constancia", font=font(SANS, 36), fill="#F4E4CC")
    c.convert("RGB").save(OUT / "D2-escena-bienvenida-1290x2796.png", quality=96)
    crop = c.resize((780, 1688), Image.Resampling.LANCZOS)
    crop.convert("RGB").save(OUT / "D2-escena-bienvenida-crop-780x1688.png", quality=96)


def build_d2_preview():
    W, H = 320, 700
    c = cover(Image.open(PHOTO_WALK), (W, H), anchor=(0.58, 0.50)).convert("RGBA")
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(H):
        t = y / (H - 1)
        a = int(8 + 218 * max(0, (t - 0.45) / 0.55) ** 1.65)
        sd.line((0, y, W, y), fill=(9, 28, 23, a))
    c.alpha_composite(shade)
    plate = Image.new("RGBA", (152, 56), (9, 28, 23, 0))
    pd = ImageDraw.Draw(plate)
    pd.rounded_rectangle((0, 0, 151, 55), radius=18, fill=(9, 28, 23, 178), outline=(247, 242, 232, 82), width=1)
    c.alpha_composite(plate, (12, 12))
    add_logo(c, (20, 18), 42, label=True, light=True)
    d = ImageDraw.Draw(c)
    d.text((18, 542), "COME FELIZ", font=font(SANS, 16), fill=SALMON)
    draw_text(d, (18, 570), "Tu bienestar,\nen movimiento.", font(SERIF, 40), CREAM)
    d.text((18, 665), "Nutrición · entrenamiento · constancia", font=font(SANS, 16), fill="#F4E4CC")
    c.convert("RGB").save(OUT / "D2-escena-bienvenida-preview-320x700.png", quality=96)


def build_e1():
    W, H = 1024, 500
    c = Image.new("RGBA", (W, H), DARK)
    d = ImageDraw.Draw(c)
    # mineral panel texture, restrained
    for y in range(H):
        col = (16 + y//70, 32 + y//90, 27 + y//100, 255)
        d.line((0, y, W, y), fill=col)
    # photo half
    food = Image.open(PHOTO_FOOD)
    paste_round(c, food, (568, 28, 998, 472), 42, anchor=(0.52, 0.50))
    d.rounded_rectangle((568, 28, 998, 472), radius=42, outline=(245, 229, 201, 90), width=2)
    add_logo(c, (58, 52), 78, label=True, light=True)
    d.text((60, 174), "COME FELIZ", font=font(SANS, 24), fill=SALMON)
    draw_text(d, (58, 214), "Nutrición real.\nProgreso que se ve.", font(SERIF, 53), CREAM)
    d.text((60, 367), "Comida · movimiento · constancia", font=font(SANS, 23), fill="#E6D7BF")
    d.rounded_rectangle((60, 416, 330, 461), radius=22, fill=TERRACOTTA)
    d.text((88, 425), "TU DÍA, MÁS CLARO", font=font(SANS, 20), fill=CREAM)
    c.convert("RGB").save(OUT / "E1-feature-graphic-1024x500.png", quality=96)


def phone_frame(dst: Image.Image, screenshot: Image.Image, box: tuple[int, int, int, int], dark=False):
    x0, y0, x1, y1 = box
    w, h = x1-x0, y1-y0
    shadow_round(dst, box, 66, 30, (0, 24), (0, 0, 0, 85))
    d = ImageDraw.Draw(dst)
    d.rounded_rectangle(box, radius=66, fill="#0A0E0C" if dark else "#222824")
    inset = 16
    screen_box = (x0+inset, y0+inset, x1-inset, y1-inset)
    paste_round(dst, screenshot, screen_box, 52, anchor=(0.5, 0.02))
    cx = (x0+x1)//2
    d.rounded_rectangle((cx-60, y0+12, cx+60, y0+27), radius=8, fill="#080B09")


def build_e2(size: tuple[int, int], name: str, screenshot_path: Path, dark=False):
    W, H = size
    c = Image.new("RGBA", size, DARK if dark else CREAM)
    d = ImageDraw.Draw(c)
    if dark:
        for y in range(H):
            t=y/(H-1)
            d.line((0,y,W,y), fill=(16+int(12*t),32+int(14*t),27+int(10*t),255))
    else:
        for y in range(H):
            t=y/(H-1)
            d.line((0,y,W,y), fill=(247-int(9*t),242-int(7*t),232-int(3*t),255))
    add_logo(c, (round(W*0.07), round(H*0.035)), round(W*0.09), label=True, light=dark)
    ink = CREAM if dark else FOREST
    accent = SALMON if dark else TERRACOTTA
    d.text((round(W*0.07), round(H*0.15)), "TU DÍA, DE UN VISTAZO", font=font(SANS, round(W*0.027)), fill=accent)
    draw_text(d, (round(W*0.07), round(H*0.19)), "Come bien.\nEntrena mejor.", font(SERIF, round(W*0.079)), ink)
    d.text((round(W*0.07), round(H*0.31)), "Nutrición, agua y movimiento en un solo lugar.", font=font(SANS, round(W*0.025)), fill="#E7D7C0" if dark else MUTED)
    screen = Image.open(screenshot_path)
    pw = round(W*0.64)
    ph = round(pw * 1846/852)
    max_h = round(H*0.60)
    if ph > max_h:
        ph=max_h; pw=round(ph*852/1846)
    px=(W-pw)//2
    py=round(H*0.38)
    phone_frame(c, screen, (px,py,px+pw,py+ph), dark=dark)
    # physical editorial object accents
    food = cover(Image.open(PHOTO_FOOD), (round(W*0.20), round(W*0.20)), anchor=(0.5,0.5))
    r=round(W*0.025)
    fx=round(W*0.73); fy=round(H*0.73)
    c.paste(food,(fx,fy),round_mask(food.size,r))
    d.rounded_rectangle((fx,fy,fx+food.width,fy+food.height),radius=r,outline=GOLD,width=max(2,round(W*0.002)))
    c.convert("RGB").save(OUT / name, quality=96)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    build_d1(False, "D1-bienvenida-390x844@2x.png")
    build_d1(True, "D1-bienvenida-dark-390x844@2x.png")
    build_d1_preview(False, "D1-bienvenida-light-preview-320x700.png")
    build_d1_preview(True, "D1-bienvenida-dark-preview-320x700.png")
    build_d2()
    build_d2_preview()
    build_e1()
    build_e2((1320, 2868), "E2-tienda-frame-1320x2868.png", SCREEN_HOY, dark=False)
    build_e2((1080, 1920), "E2-tienda-frame-1080x1920.png", SCREEN_PROGRESS, dark=True)


if __name__ == "__main__":
    main()
