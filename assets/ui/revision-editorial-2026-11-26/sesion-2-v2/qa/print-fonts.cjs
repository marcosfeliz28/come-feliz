const fs=require('fs'),path=require('path'),cp=require('child_process');
module.exports=()=>{
  const manifest=JSON.parse(cp.execFileSync('python',[path.join(__dirname,'build-print-fonts.py')],{encoding:'utf8',maxBuffer:4*1024*1024}));
  return {css:fs.readFileSync(manifest.cssPath,'utf8'),manifest};
};
