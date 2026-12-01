"""Render the SW-16 review sheet from the approved local nav photographs.

This renders review imagery only. It is not app output or device evidence.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
OUT = Path(__file__).parent / "renders"
OUT.mkdir(parents=True, exist_ok=True)
ASSETS = ROOT / "assets/icons/tabs"
FONT_UI = ROOT / "assets/fonts/IBMPlexSans-Variable.ttf"
FONT_SERIF = ROOT / "assets/fonts/SourceSerif4-Variable.ttf"

THEMES = {
    "light": {"bg":"#F7F5F1","surface":"#FFFDFA","ink":"#183E33","muted":"#56675F","line":"#D9D1C5","accent":"#B74426","accent_soft":"#F6E4DC","nav":"#FBFAF7","stage":"#ECE8E0","stage2":"#F8F6F1"},
    "dark": {"bg":"#10201B","surface":"#192C25","ink":"#F7F5F1","muted":"#BDC9C0","line":"#34483F","accent":"#FFB39F","accent_soft":"#432A22","nav":"#14251F","stage":"#18251F","stage2":"#283A31"},
}

def f(path, size, index=0):
    font=ImageFont.truetype(str(path), size)
    axes=font.get_variation_axes()
    axes[0]["default"]=650 if index else 400
    font.set_variation_by_axes([axes[0]["default"], axes[1]["default"]])
    return font

def text(draw, xy, s, font, fill, anchor=None):
    draw.text(xy, s, font=font, fill=fill, anchor=anchor)

def rr(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def wrap(draw, s, font, max_width):
    words=s.split(); rows=[]; line=""
    for word in words:
        maybe=(line+" "+word).strip()
        if draw.textbbox((0,0),maybe,font=font)[2] <= max_width: line=maybe
        else:
            if line: rows.append(line)
            line=word
    if line: rows.append(line)
    return rows

def draw_phone(draw, x, y, width, height, option, theme, large, keyboard=False):
    c=THEMES[theme]; s=1 if large else 0
    rr(draw,(x,y,x+width,y+height),28,c["bg"],"#BDB6AA",2)
    text(draw,(x+17,y+7),"9:41",f(FONT_UI,11),c["muted"])
    text(draw,(x+width-18,y+7),"●●●  ▰",f(FONT_UI,10),c["muted"],"ra")
    draw.line((x,y+31,x+width,y+31),fill=c["line"],width=1)
    text(draw,(x+20,y+52),"Come Feliz",f(FONT_SERIF,21),c["ink"],"lm")
    if option=="A":
        rr(draw,(x+width-63,y+36,x+width-20,y+78),13,c["surface"],c["line"],1)
        cx=x+width-42; cy=y+56
        draw.ellipse((cx-8,cy-8,cx+8,cy+8),outline=c["ink"],width=2)
        draw.ellipse((cx-2.5,cy-2.5,cx+2.5,cy+2.5),fill=c["ink"])
        for deg in range(0,360,45):
            import math
            a=math.radians(deg); draw.line((cx+10*math.cos(a),cy+10*math.sin(a),cx+13*math.cos(a),cy+13*math.sin(a)),fill=c["ink"],width=2)
    draw.line((x,y+89,x+width,y+89),fill=c["line"],width=1)
    left=x+21; right=x+width-21; maxw=right-left
    text(draw,(left,y+112),"MACROS · RESUMEN" if option=="A" else "MACROS",f(FONT_UI,11),c["muted"])
    title_f=f(FONT_SERIF,28)
    if keyboard:
        text(draw,(left,y+147),"Resumen · contenido desplazado",f(FONT_UI,12,index=1),c["muted"])
        text(draw,(left,y+180),"Tus comidas",f(FONT_SERIF,19),c["ink"])
        ey=y+211
        rr(draw,(left,ey,right,ey+105),14,c["surface"],c["line"],1)
        text(draw,(left+15,ey+18),"Aún no hay comidas registradas",f(FONT_UI,15 if not large else 17),c["ink"])
        msg=wrap(draw,"Cuando agregues una comida, aparecerá aquí una sola vez.",f(FONT_UI,14 if not large else 16),maxw-30)
        for i,line in enumerate(msg[:2]): text(draw,(left+15,ey+49+21*i),line,f(FONT_UI,14 if not large else 16),c["muted"])
    else:
        text(draw,(left,y+143),"Tu día, en equilibrio",title_f,c["ink"])
        text(draw,(left,y+169),"Lunes, 1 de diciembre",f(FONT_UI,15 if not large else 17),c["muted"])
        by=y+200; bh=139
        rr(draw,(left,by,right,by+bh),16,c["surface"],c["line"],1)
        text(draw,(left+16,by+20),"Balance de hoy",f(FONT_UI,16 if not large else 18),c["ink"])
        bodyfont=f(FONT_UI,15 if not large else 17)
        bodylines=wrap(draw,"Registra tus comidas para ver aquí tu resumen del día.",bodyfont,maxw-122)
        for i,line in enumerate(bodylines[:3]): text(draw,(left+16,by+52+24*i),line,bodyfont,c["muted"])
        cx=right-48; cy=by+74; r=38
        draw.ellipse((cx-r,cy-r,cx+r,cy+r),fill=c["line"])
        draw.ellipse((cx-r+7,cy-r+7,cx+r-7,cy+r-7),fill=c["surface"])
        text(draw,(cx,cy),"Hoy",f(FONT_UI,16),c["ink"],"mm")
    if not keyboard:
        text(draw,(left,y+371),"Tus comidas",f(FONT_SERIF,19),c["ink"])
        text(draw,(right,y+373),"REGISTRAR",f(FONT_UI,16),c["accent"],"ra")
        ey=y+402
        rr(draw,(left,ey,right,ey+105),14,c["surface"],c["line"],1)
        text(draw,(left+15,ey+18),"Aún no hay comidas registradas",f(FONT_UI,15 if not large else 17),c["ink"])
        msg=wrap(draw,"Cuando agregues una comida, aparecerá aquí una sola vez.",f(FONT_UI,14 if not large else 16),maxw-30)
        for i,line in enumerate(msg[:2]): text(draw,(left+15,ey+49+21*i),line,f(FONT_UI,14 if not large else 16),c["muted"])
    navh=75; keyboard_h=190 if keyboard else 0; navy=y+height-navh-keyboard_h; draw.rectangle((x+2,navy,x+width-2,y+height-2),fill=c["nav"])
    draw.line((x,navy,x+width,navy),fill=c["line"],width=1)
    if option=="A":
        sh=59; sy=navy-sh; draw.rectangle((x+2,sy,x+width-2,navy),fill=c["nav"]); draw.line((x,sy,x+width,sy),fill=c["line"],width=1)
        labels=["Resumen","Comidas","Agua y","Progreso"]
        sizes=[17 if large else 16]*4
        widths=[width/4]*4
        for i,label in enumerate(labels):
            xx=x+i*width/4; tc=c["ink"] if i==0 else c["muted"]
            if i==2:
                text(draw,(xx+width/8,sy+19),"Agua y",f(FONT_UI,sizes[i],index=1),c["ink"],"mm")
                text(draw,(xx+width/8,sy+38),"hábitos",f(FONT_UI,sizes[i],index=1),c["ink"],"mm")
            else: text(draw,(xx+width/8,sy+30),label,f(FONT_UI,sizes[i],index=1 if i==0 else 0),tc,"mm")
        draw.rounded_rectangle((x+width/8-11,navy-4,x+width/8+11,navy-2),radius=1,fill=c["accent"])
    items=[("Macros","hoy"),("Ejercicios","ejercicios"),("Registrar","registrar"),("Planes","planes"),("Coach","coach")] if option=="A" else [("Macros","hoy"),("Progre.","progreso"),("Entrena","ejercicios"),("Añadir","registrar"),("Planes","planes"),("Coach","coach"),("Ajustes","ajustes")]
    colw=width/len(items)
    for i,(label,asset) in enumerate(items):
        center=x+colw*(i+.5); img=Image.open(ASSETS/f"{asset}.webp").convert("RGBA").resize((31,31),Image.Resampling.LANCZOS)
        if option=="B" and i==0:
            rr(draw,(x+i*colw+1,navy+1,x+(i+1)*colw-1,navy+navh-1),9,c["accent_soft"],c["accent"],1)
        draw._image.paste(img,(int(center-15.5),int(navy+4)),img)
        fs=(13 if large else 12) if option=="B" else (17 if large else 16)
        ft=f(FONT_UI,fs,index=1 if i==0 else 0)
        label_width=draw.textbbox((0,0),label,font=ft)[2]
        text(draw,(center,navy+54),label,ft,c["accent"] if i==0 else c["ink"],"mm")
        if i==0: draw.rounded_rectangle((center-10,navy+navh-4,center+10,navy+navh-2),radius=1,fill=c["accent"])
    if keyboard:
        ky=y+height-keyboard_h; draw.rectangle((x+2,ky,x+width-2,y+height-2),fill="#D5D8DC")
        text(draw,(x+width/2,ky+12),"TECLADO ILUSTRATIVO",f(FONT_UI,10,index=1),"#59636B","mm")
        for row,chars in enumerate(("qwertyuiop","asdfghjkl","⇧zxcvbnm⌫")):
            yy=ky+32+row*35; count=len(chars); pad=8; gap=3; keyw=(width-2*pad-gap*(count-1))/count
            for j,ch in enumerate(chars):
                xx=x+pad+j*(keyw+gap); rr(draw,(xx,yy,xx+keyw,yy+28),4,"#F6F7F8")
                text(draw,(xx+keyw/2,yy+14),ch,f(FONT_UI,12),"#272A2D","mm")
        yy=ky+142; rr(draw,(x+8,yy,x+width-8,yy+30),5,"#F6F7F8"); text(draw,(x+width/2,yy+15),"espacio　　↵",f(FONT_UI,12),"#272A2D","mm")

def render(theme,width,large,keyboard=False):
    stage=30; gap=28; header=142; ph=690; outer=42
    canvas_w=outer*2+width*2+gap
    canvas_h=header+ph+340
    im=Image.new("RGB",(canvas_w,canvas_h),THEMES[theme]["stage"])
    d=ImageDraw.Draw(im); d._image=im
    c=THEMES[theme]
    text(d,(outer,27),"COME FELIZ  /  SW-16",f(FONT_UI,13,index=1),c["muted"])
    text(d,(outer,58),"Dos propuestas de navegación inferior",f(FONT_SERIF,33),c["ink"])
    subtitle=f"Comparación {width} dp · tema {('claro' if theme=='light' else 'oscuro')} · texto {'muy grande' if large else 'normal'}"
    if keyboard: subtitle+=" · teclado abierto"
    text(d,(outer,108),subtitle,f(FONT_UI,15),c["muted"])
    y=header
    draw_phone(d,outer,y,width,ph,"A",theme,large,keyboard)
    bx=outer+width+gap; draw_phone(d,bx,y,width,ph,"B",theme,large,keyboard)
    text(d,(outer,y+ph+22),"A · DOS NIVELES ABAJO   ·   recomendada",f(FONT_UI,15,index=1),c["ink"])
    text(d,(bx,y+ph+22),"B7 · SIETE DESTINOS EN UNA FILA   ·   etiquetas cortas",f(FONT_UI,15,index=1),c["ink"])
    gallery_y=y+ph+58
    text(d,(outer,gallery_y),"A · FILAS CONTEXTUALES RESTANTES",f(FONT_UI,13,index=1),c["muted"])
    rows=[("EJERCICIOS",["Inicio","Rutinas","Mapa","Historial"]),("PLANES",["Retos","A medida","Mis planes"]),("COACH",["Coach","Servicios","Mi resumen"])]
    for i,(name,labels) in enumerate(rows):
        ry=gallery_y+25+i*82
        text(d,(outer,ry),name,f(FONT_UI,11,index=1),c["muted"])
        cell_w=width/len(labels); row_y=ry+18; row_h=57
        rr(d,(outer,row_y,outer+width,row_y+row_h),12,c["nav"],c["line"],1)
        for j,label in enumerate(labels):
            x0=outer+j*cell_w; active=j==0
            if active: rr(d,(x0+3,row_y+4,x0+cell_w-3,row_y+row_h-4),9,c["accent_soft"])
            ft=f(FONT_UI,18 if large else 16,index=1 if active else 0)
            text(d,(x0+cell_w/2,row_y+row_h/2),label,ft,c["ink"] if active else c["muted"],"mm")
            if active: d.rounded_rectangle((x0+cell_w/2-10,row_y+row_h-5,x0+cell_w/2+10,row_y+row_h-3),radius=1,fill=c["accent"])
    note_x=bx; note_y=gallery_y+4
    text(d,(note_x,note_y),"B7 · LÍMITE DE ESPACIO",f(FONT_UI,13,index=1),c["muted"])
    body=f(FONT_UI,16)
    note_lines=wrap(d,"Siete destinos comparten el mismo ancho: 51 dp por celda a 360 dp. Las etiquetas compactas quedan bajo 16 px; se conserva el nombre completo como etiqueta accesible.",body,width)
    for i,line in enumerate(note_lines): text(d,(note_x,note_y+34+i*24),line,body,c["ink"])
    body2=f(FONT_UI,14)
    note2=wrap(d,"Ajustes gana una pestaña y el engranaje queda en A. B7 supera la recomendación habitual de 3–5 destinos.",body2,width)
    for i,line in enumerate(note2): text(d,(note_x,note_y+34+(len(note_lines)+1)*24+i*21),line,body2,c["muted"])
    out=OUT/f"sw16-{theme}-{width}-{'muy-grande' if large else 'normal'}{'-teclado' if keyboard else ''}.png"
    im.save(out,optimize=True)
    return out

if __name__=="__main__":
    import argparse
    ap=argparse.ArgumentParser()
    ap.add_argument("--theme",choices=("light","dark"))
    ap.add_argument("--width",type=int,choices=(360,394))
    ap.add_argument("--normal",action="store_true")
    ap.add_argument("--keyboard",action="store_true")
    args=ap.parse_args()
    themes=[args.theme] if args.theme else ["light","dark"]
    widths=[args.width] if args.width else [360,394]
    for t in themes:
        for w in widths:
            print(render(t,w,not args.normal,args.keyboard))
