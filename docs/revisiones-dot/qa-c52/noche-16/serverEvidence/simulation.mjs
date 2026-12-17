import {DatabaseSync} from 'node:sqlite'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {backupDatabase,BACKUP_TABLES} from '../../cf-worker-deploy-20261216/server/src/lib/backup.ts'
const db=new DatabaseSync(':memory:'), dir='cf-worker-deploy-20261216/server/migrations/'
for(const f of readdirSync(dir).filter(x=>x.endsWith('.sql')).sort())db.exec(readFileSync(dir+f,'utf8'))
let queries=[],data
const env={DB:{prepare(sql){queries.push(sql); const stmt=db.prepare(sql);const call=(...args)=>({all:async()=>({results:stmt.all(...args)})});return {...call(),bind:call}}},BACKUPS:{put:async(k,b)=>{data=JSON.parse(gunzipSync(b))},list:async()=>({objects:[],truncated:false})}}
const result=await backupDatabase(env,Date.parse('2026-12-16T08:17:00Z'))
console.log(JSON.stringify({fake:true,sqliteInMemory:true,result,readsPhotoCredits:queries.some(x=>x.includes('photo_credits')),format:data.format,tables:Object.keys(data.tables).sort(),declared:BACKUP_TABLES.length},null,2))
