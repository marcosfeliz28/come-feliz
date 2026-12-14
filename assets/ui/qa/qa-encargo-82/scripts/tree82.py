import ui,re,time,json,sys
def tree():
    d=ui.dump(); out=[]
    for m in re.finditer(r'<node([^>]*)>',d):
        a=m.group(1); g=lambda k:(re.search(k+'="([^"]*)"',a) or [None,''])[1]
        b=re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',a)
        if not b: continue
        x0,y0,x1,y1=map(int,b.groups())
        if y1<=150 or y0>=1480: continue
        out.append({'t':g('text'),'d':g('content-desc'),'c':g('clickable'),'cls':g('class').split('.')[-1],'y':y0,'x':x0,'w':x1-x0,'h':y1-y0})
    return out
def snap(label,scrolls):
    res=[]
    for k in range(scrolls+1):
        tr=tree()
        unl=[n for n in tr if n['c']=='true' and not (n['t'] or n['d'])]
        res.append({'scroll':k,'orden':[ (n['t'] or n['d'])[:60] for n in tr if (n['t'] or n['d'])],'clicables_sin_etiqueta':[(n['cls'],n['x'],n['y'],n['w'],n['h']) for n in unl]})
        if k<scrolls: ui.sh('input','swipe','360','1250','360','450','500'); time.sleep(1.3)
    json.dump(res,open('e81/tree_%s.json'%label,'w'),ensure_ascii=True,indent=1)
    return res
if __name__=='__main__':
    r=snap(sys.argv[1],int(sys.argv[2]))
    for s in r: print(s['scroll'],len(s['orden']),'sin etiqueta:',s['clicables_sin_etiqueta'][:6]); print('   ',s['orden'][:14])
