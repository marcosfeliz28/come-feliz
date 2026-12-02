"""Render candidate C for SW-16 review; these are conceptual plates, not app screenshots."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
OUT=HERE/'renders'
ASSETS=ROOT/'assets/icons/tabs'
UI=ROOT/'assets/fonts/IBMPlexSans-Variable.ttf'
SERIF=ROOT/'assets/fonts/SourceSerif4-Variable.ttf'
THEME={
 'light':dict(bg='#F7F5F1',surface='#FFFDFA',ink='#183E33',muted='#56675F',line='#D9D1C5',accent='#B74426',soft='#F6E4DC',nav='#FBFAF7',stage='#E9E6DF',shadow='#183E3320'),
 'dark':dict(bg='#10201B',surface='#192C25',ink='#F7F5F1',muted='#BDC9C0',line='#34483F',accent='#FFB39F',soft='#432A22',nav='#14251F',stage='#0B1713',shadow='#00000038')}
S=2

def font(path,size,bold=False):
 f=ImageFont.truetype(str(path),size*S)
 axes=f.get_variation_axes()
 f.set_variation_by_axes([650 if bold else 400, axes[1]['default']])
 return f

def rr(d,box,r,fill,outline=None,w=1):
 d.rounded_rectangle(tuple(round(q*S) for q in box),radius=r*S,fill=fill,outline=outline,width=w*S if outline else 1)

def txt(d,x,y,s,ft,color,anchor=None):
 d.text((round(x*S),round(y*S)),s,font=ft,fill=color,anchor=anchor)

def line(d,xy,color,w=1): d.line(tuple(round(q*S) for q in xy),fill=color,width=max(1,round(w*S)))

def draw_status(d,width,c):
 # Vector status indicators avoid missing-glyph boxes in exported typefaces.
 x=width-51; y=14
 for i,h in enumerate((4,7,10,13)):
  rr(d,(x+i*4,y+13-h,x+i*4+2,y+13),0,c['muted'])
 rr(d,(width-22,8,width-10,19),2,None,c['muted'])
 d.rectangle((int((width-10)*S),int(11*S),int((width-8)*S),int(16*S)),fill=c['muted'])
 d.rectangle((int((width-20)*S),int(10*S),int((width-13)*S),int(17*S)),fill=c['muted'])

def draw_gear(d,cx,cy,c):
 rr(d,(cx-24,cy-24,cx+24,cy+24),13,c['surface'],c['line'])
 d.ellipse(((cx-7)*S,(cy-7)*S,(cx+7)*S,(cy+7)*S),outline=c['ink'],width=2*S)
 d.ellipse(((cx-2.5)*S,(cy-2.5)*S,(cx+2.5)*S,(cy+2.5)*S),fill=c['ink'])
 for x1,y1,x2,y2 in [(0,-11,0,-8),(0,8,0,11),(-11,0,-8,0),(8,0,11,0),(-8,-8,-6,-6),(6,6,8,8),(8,-8,6,-6),(-6,6,-8,8)]: line(d,(cx+x1,cy+y1,cx+x2,cy+y2),c['ink'],1.5)

def draw_home(d,cx,cy,color):
 # crisp, small vector mark; center destination has a separately colored physical button face
 line(d,(cx-8,cy,cx,cy-7,cx+8,cy),color,1.7)
 line(d,(cx-6,cy-1,cx-6,cy+7,cx+6,cy+7,cx+6,cy-1),color,1.7)
 rr(d,(cx-1.5,cy+2,cx+1.5,cy+7),1,color)

def draw_back(d,cx,cy,color):
 line(d,(cx+7,cy,cx-7,cy),color,1.7); line(d,(cx-7,cy,cx-1,cy-6),color,1.7); line(d,(cx-7,cy,cx-1,cy+6),color,1.7)

def photo_icon(name,size=26):
 im=Image.open(ASSETS/f'{name}.webp').convert('RGBA')
 return im.resize((size*S,size*S),Image.Resampling.LANCZOS)

def draw_nav(d,x,y,w,h,c,active,theme):
 d.rectangle((x*S,y*S,(x+w)*S,(y+h)*S),fill=c['nav']); line(d,(x,y,x+w,y),c['line'])
 labels=['Macros','Ejercicios','Inicio','Planes','Coach']; imgs=['hoy','ejercicios',None,'planes','coach']; cw=w/5
 for i,label in enumerate(labels):
  cx=x+(i+.5)*cw
  if i==2:
   # Raised matte central action is always the stable home destination.
   rr(d,(cx-25,y-12,cx+25,y+42),15,c['shadow'])
   rr(d,(cx-24,y-14,cx+24,y+40),14,c['accent'],c['accent'])
   draw_home(d,cx,y+5,c['bg'])
   txt(d,cx,y+28,label,font(UI,12,True),c['bg'],'mt')
  else:
   icon=photo_icon(imgs[i],26); d._im.alpha_composite(icon,(round((cx-13)*S),round((y+7)*S)))
   txt(d,cx,y+43,label,font(UI,16,i==active),c['accent'] if i==active else c['ink'],'mt')
   if i==active:
    rr(d,(cx-10,y+h-5,cx+10,y+h-3),1,c['accent'])

def area_screen(theme,width,which):
 c=THEME[theme]; height=820 if width==360 else 844
 im=Image.new('RGBA',(width*S,height*S),c['bg']); d=ImageDraw.Draw(im); d._im=im
 # status / app bar
 txt(d,20,17,'9:41',font(UI,11,True),c['muted'])
 draw_status(d,width,c)
 line(d,(0,29,width,29),c['line'])
 if which=='area':
  txt(d,20,59,'Come Feliz',font(SERIF,21,True),c['ink'],'lm'); draw_gear(d,width-40,55,c); line(d,(0,88,width,88),c['line'])
  txt(d,22,115,'MACROS',font(UI,11,True),c['muted'])
  txt(d,22,160,'Elige una sección',font(SERIF,27,True),c['ink'])
  txt(d,22,196,'Cada opción abre su página.',font(UI,16),c['muted'])
  rows=[('Resumen','Balance y resumen del día'),('Comidas','Registro y detalle de comidas'),('Agua y hábitos','Seguimiento diario'),('Progreso','Tendencias y evolución')]
  y=225
  for idx,(title,desc) in enumerate(rows):
   rr(d,(21,y,width-21,y+62),14,c['surface'],c['line'])
   txt(d,37,y+23,title,font(UI,17,idx==0),c['ink'],'lm')
   txt(d,37,y+45,desc,font(UI,16),c['muted'],'lm')
   # clear direction affordance
   line(d,(width-39,y+31,width-33,y+31),c['accent'],1.5); line(d,(width-36,y+28,width-33,y+31,width-36,y+34),c['accent'],1.5)
   y+=71
  rr(d,(21,y+8,width-21,y+71),14,c['soft'])
  txt(d,37,y+31,'Una página por tarea, sin otra barra fija.',font(UI,16),c['ink'],'lm')
 else:
  rr(d,(18,35,66,83),13,c['surface'],c['line'])
  draw_back(d,42,59,c['ink']); txt(d,73,58,'Atrás',font(UI,16,True),c['ink'],'lm')
  draw_gear(d,width-40,59,c); line(d,(0,90,width,90),c['line'])
  txt(d,22,120,'MACROS  /  COMIDAS',font(UI,11,True),c['muted'])
  txt(d,22,158,'Tus comidas',font(SERIF,28,True),c['ink'])
  txt(d,22,198,'Añade y consulta tus registros.',font(UI,16),c['muted'])
  rr(d,(21,218,width-21,350),16,c['surface'],c['line'])
  # empty-state visual: plate with simple real-object icon absent; keep content clear and respectful
  txt(d,width/2,250,'Todavía no hay comidas',font(UI,17,True),c['ink'],'mt')
  txt(d,width/2,281,'Cuando registres una comida,',font(UI,15),c['muted'],'mt')
  txt(d,width/2,303,'la verás aquí.',font(UI,15),c['muted'],'mt')
  rr(d,(39,360,width-39,410),12,c['accent'])
  txt(d,width/2,385,'Añadir comida',font(UI,16,True),c['bg'],'mm')
  txt(d,22,444,'Más opciones',font(SERIF,19,True),c['ink'])
  for i,(title,desc) in enumerate([('Ver historial','Consultar días anteriores')]):
   y=474+i*67
   rr(d,(21,y,width-21,y+56),13,c['surface'],c['line'])
   txt(d,37,y+21,title,font(UI,16,True),c['ink'],'lm'); txt(d,37,y+41,desc,font(UI,16),c['muted'],'lm')
   txt(d,width-39,y+28,'›',font(UI,23),c['accent'],'mm')
 # bottom nav exactly one persistent row
 navh=74; navy=height-navh
 draw_nav(d,0,navy,width,navh,c,0,theme)
 return im.convert('RGB')

def render(theme,width):
 c=THEME[theme]; h=820 if width==360 else 844
 pad=36; gap=28; head=160
 W=pad*2+width*2+gap; H=head+h+76
 canvas=Image.new('RGB',(W*S,H*S),c['stage']); d=ImageDraw.Draw(canvas)
 txt(d,pad,30,'COME FELIZ  /  SW-16 · PROPUESTA C',font(UI,13,True),c['muted'])
 txt(d,pad,56,'Áreas claras. Inicio siempre a mano.',font(SERIF,29,True),c['ink'])
 txt(d,pad,98,f'{width} dp · {"claro" if theme=="light" else "oscuro"} · texto de controles ≥16 px',font(UI,14),c['muted'])
 for i,label in enumerate(['1 · Área Macros','2 · Página Comidas']):
  x=pad+i*(width+gap)
  txt(d,x,head-27,label,font(UI,14,True),c['ink'])
  phone=area_screen(theme,width,'area' if i==0 else 'detail')
  canvas.paste(phone,(x*S,head*S))
 # footer rationale
 yy=head+h+24
 txt(d,pad,yy,'Cinco destinos',font(UI,15,True),c['ink'])
 txt(d,pad+width+gap,yy,'Atrás arriba · Inicio al centro',font(UI,15,True),c['ink'])
 return canvas

if __name__=='__main__':
 import argparse
 ap=argparse.ArgumentParser(); ap.add_argument('--theme',choices=['light','dark'],required=True); ap.add_argument('--width',type=int,choices=[360,394],required=True); a=ap.parse_args()
 out=OUT/f'sw16-c-{a.theme}-{a.width}.png'; render(a.theme,a.width).save(out,optimize=True); print(out)
