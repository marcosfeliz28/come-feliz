/* Print-only reference wrapping and measured pagination; never changes app files. */
module.exports=async function prepareHealthPrint(page,key){
  if(!['spirulina','valeriana'].includes(key))return null;
  await page.addStyleTag({content:`@media print{
    .page-${key} .flow{gap:16px}.page-${key} .stack{gap:12px}
    .page-${key} #content{padding-bottom:0}
    .page-${key} section[aria-labelledby="supp-evidence-title"],
    .page-${key} .supplement-dose{break-inside:avoid}
    .page-${key} .source-link{display:block!important;min-height:0}
    .page-${key} .source-link[href]:after{content:none!important}
    .print-source-url{display:block;font-size:12pt;font-weight:400;overflow-wrap:normal;word-break:normal;line-height:1.45}
    .print-source-url span{white-space:nowrap}
  }`});
  const references=await page.evaluate(()=>[...document.querySelectorAll('.source-link[href]')].map(a=>{
    const url=new URL(a.href);if(!['https:','http:'].includes(url.protocol))return null;
    const parts=[url.origin,...url.pathname.split('/').filter(Boolean).map(part=>'/'+part)];
    if(url.search)parts.push(url.search);if(url.hash)parts.push(url.hash);
    const box=document.createElement('span');box.className='print-source-url';
    parts.forEach((part,index)=>{if(index)box.appendChild(document.createElement('wbr'));const span=document.createElement('span');span.textContent=(index===0?'(':'')+part+(index===parts.length-1?')':'');box.appendChild(span)});
    a.appendChild(box);return {href:a.href,printed:box.textContent};
  }).filter(Boolean));
  await page.evaluate(()=>document.fonts.ready);
  const layout=await page.evaluate(key=>{
    const limit=265/25.4*96,screen=document.getElementById('screen');
    const evidence=document.querySelector('section[aria-labelledby="supp-evidence-title"]');
    const origin=screen.getBoundingClientRect().top;
    if(key==='spirulina'){
      const media=document.querySelector('.supplement-photo .photo-media');
      const what=evidence.nextElementSibling;what.style.breakBefore='page';
      let width=320;
      while(width>=252){
        media.style.maxWidth=width+'px';media.style.marginInline='auto';
        if(evidence.getBoundingClientRect().bottom-origin<=limit-8)break;
        width-=4;
      }
      if(width<252)throw Error('Evidence and its reference do not fit the first print page: '+JSON.stringify({limit,bottom:evidence.getBoundingClientRect().bottom-origin,blocks:[...evidence.parentElement.children].slice(0,4).map(e=>({tag:e.tagName,classes:e.className,y:e.getBoundingClientRect().top-origin,h:e.getBoundingClientRect().height,text:e.innerText.slice(0,80)}))}));
      const last=evidence.parentElement.lastElementChild;
      const remainder=last.getBoundingClientRect().bottom-what.getBoundingClientRect().top;
      if(remainder>limit-8)throw Error('Health content and complete final control exceed second print page');
      const image=media.querySelector('img');
      return {evidenceBottomCssPx:evidence.getBoundingClientRect().bottom-origin,pageContentCssPx:limit,
        imageCssWidth:image.getBoundingClientRect().width,naturalWidth:image.naturalWidth,
        calculatedPpi:image.naturalWidth/image.getBoundingClientRect().width*96,
        secondModuleCssHeight:remainder,measuredBeforeExport:true};
    }
    return {pageContentCssPx:limit,evidenceBottomCssPx:evidence.getBoundingClientRect().bottom-origin,measuredBeforeExport:true};
  },key);
  return {references,layout};
};
