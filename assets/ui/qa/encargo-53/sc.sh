# uso: sc.sh <nombre>  (con la pantalla ya delante)
source /c/Users/marco/cf-noche/e42/h.sh >/dev/null; cd /c/Users/marco/cf-noche/e53
n=$1; F=$(bash sec.sh); echo "$n: $F" | tee -a secure.txt
a exec-out screencap -p > $n-captura.png
a shell input keyevent KEYCODE_APP_SWITCH; sleep 2; a exec-out screencap -p > rec.tmp.png; a shell input keyevent 4; sleep 2
python -c "
from PIL import Image
im=Image.open('$n-captura.png').convert('L'); c=im.crop((0,120,720,1500)); print('$n captura: brillo max en el centro', c.getextrema()[1])
Image.open('rec.tmp.png').crop((144,230,580,1295)).save('$n-recientes.png')"; rm rec.tmp.png
