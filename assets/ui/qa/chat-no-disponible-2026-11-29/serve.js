const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.ttf':'font/ttf','.wasm':'application/wasm','.ico':'image/x-icon','.svg':'image/svg+xml'};
http.createServer((req,res)=>{
 let p=decodeURIComponent(req.url.split('?')[0]); let f=path.join(root,p);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()) f=path.join(root,'index.html');
 const h={'Content-Type':types[path.extname(f)]||'application/octet-stream','Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'credentialless'};
 const st=fs.statSync(f); const r=req.headers.range;
 if(r){const m=/bytes=(\d*)-(\d*)/.exec(r);const s=+m[1]||0,e=m[2]?+m[2]:st.size-1;h['Content-Range']=`bytes ${s}-${e}/${st.size}`;h['Accept-Ranges']='bytes';h['Content-Length']=e-s+1;res.writeHead(206,h);fs.createReadStream(f,{start:s,end:e}).pipe(res);}
 else{h['Content-Length']=st.size;h['Accept-Ranges']='bytes';res.writeHead(200,h);fs.createReadStream(f).pipe(res);}
}).listen(8103);
