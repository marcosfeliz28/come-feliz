const http=require('http'),fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'../../../../../dist');
const T={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.ico':'image/x-icon','.svg':'image/svg+xml','.wasm':'application/wasm'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);let f=path.join(root,p);
if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){f=fs.existsSync(f+'.html')?f+'.html':path.join(root,'index.html');}
r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8108);
