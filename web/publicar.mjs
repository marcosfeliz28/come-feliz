import {copyFileSync, mkdirSync, readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const files = [
  "PrototipoWhey.webp",
  "Sentadilla-360.mp4",
  "agenda-s.webp",
  "agenda.webp",
  "data.html",
  "delete-account.html",
  "en.html",
  "favicon.svg",
  "index.html",
  "iphone-s.webp",
  "iphone.webp",
  "pesa-s.webp",
  "pesa.webp",
  "privacy.html",
  "robots.txt",
  "sentadilla.jpg",
  "sentadilla.webm",
  "sitemap.xml",
  "support.html",
  "terms.html"
]
const out = 'dist'
mkdirSync(out,{recursive:true})
for(const name of files) {
  const source = name==='en.html' ? 'en/index.html' : name
  const content = readFileSync(source)
  if(!content.length || content.subarray(0,43).toString().startsWith('version https://git-lfs.github.com')) throw Error(source)
  if(name==='index.html'||name==='en.html'){
    const html=content.toString()
    for(const asset of html.matchAll(/(?:src="|poster="|url\(['"]?)([\w.-]+\.(?:mp4|webm|webp|jpg))/g)){
      if(!files.includes(asset[1])) throw Error(asset[1])
    }
  }
  copyFileSync(source,out+'/'+name)
}
console.log(files.length+' archivos para publicar')
