import ui,time,sys,io,subprocess
from PIL import Image
def lectura(tag):
    ui.sh('am','force-stop',ui.P); time.sleep(2)
    ui.sh('am','start','-a','android.intent.action.VIEW','-d','comefeliz-qa://diagnostics',ui.P); time.sleep(8)
    n=[x for x in ui.nodes() if x[0] and 'conteos' in x[0]]
    b=subprocess.run(ui.A+['exec-out','screencap','-p'],capture_output=True).stdout
    im=Image.open(io.BytesIO(b)); y=n[0][3]
    im.crop((0,max(0,y-90),720,y+90)).save(f'e86/c51/conteos_{tag}.png')
    print(tag,n[0][0]); return n[0][0]
if __name__=='__main__': lectura(sys.argv[1])
