/** Proposal only. Not registered in Supplement or parseOne. No product dose recommendation. */
type Source = {name:string; url:string};
type Scope = 'total-intake' | 'supplements-and-medications' | 'component-only';
type Stage = 'general' | 'pregnancy' | 'lactation';
type Unit = 'mg/day' | 'g/day' | 'mcg/day';
type Age = {minMonths:number; maxMonths?:number; stage:Stage};
type Group = Age & ({status:'official'; value:number} | {status:'not-established'; value?:never});
export type UpperLimit =
  | {status:'official'; nutrient:string; unit:Unit; scope:Scope; groups:Group[]; source:Source}
  | {status:'not-established'|'not-verified'|'not-applicable'; value?:never; groups?:never; scope:Scope; source:Source};

const keys = (r:Record<string,unknown>,allowed:string[])=>Object.keys(r).every(k=>allowed.includes(k));
const asRecord = (x:unknown):Record<string,unknown>|null => x!==null && typeof x==='object' && !Array.isArray(x) ? x as Record<string,unknown> : null;
const inList = (x:unknown,list:string[])=>typeof x==='string' && list.includes(x);
export function isUpperLimit(input:unknown, allowedHosts:ReadonlySet<string>):input is UpperLimit {
  const x=asRecord(input);
  if(!x || !inList(x.scope,['total-intake','supplements-and-medications','component-only'])) return false;
  const s=asRecord(x.source);
  if(!s || !keys(s,['name','url']) || typeof s.name!=='string' || s.name.trim().length<3 || s.name.length>160 || typeof s.url!=='string' || s.url.length>512) return false;
  try {const u=new URL(s.url); if(u.protocol!=='https:' || u.username || u.password || u.port || !allowedHosts.has(u.hostname.toLowerCase())) return false;} catch {return false;}
  if(x.status!=='official') return inList(x.status,['not-established','not-verified','not-applicable']) && keys(x,['status','scope','source']);
  if(!keys(x,['status','nutrient','unit','scope','groups','source']) || typeof x.nutrient!=='string' || !/^[a-z][a-z0-9-]{1,39}$/.test(x.nutrient) || !inList(x.unit,['mg/day','g/day','mcg/day']) || !Array.isArray(x.groups) || x.groups.length<1 || x.groups.length>30) return false;
  const groups: Array<{stage:string; lo:number; hi:number}>=[];
  for(const item of x.groups) {
    const g=asRecord(item);
    if(!g || !keys(g,['minMonths','maxMonths','stage','status','value']) || !inList(g.stage,['general','pregnancy','lactation'])) return false;
    if(typeof g.minMonths!=='number' || !Number.isInteger(g.minMonths) || g.minMonths<0 || g.minMonths>1800) return false;
    const hi=g.maxMonths??Infinity;
    if(typeof hi!=='number'||(g.maxMonths!==undefined && (!Number.isInteger(hi)||hi<g.minMonths||hi>1800))) return false;
    if(g.status==='official') {
      if(typeof g.value!=='number' || !Number.isFinite(g.value) || g.value<=0) return false;
    } else if(g.status!=='not-established'||Object.hasOwn(g,'value')) return false;
    const stage=g.stage as string;
    if(groups.some(other=>other.stage===stage && g.minMonths as number<=other.hi && hi>=other.lo)) return false;
    groups.push({stage,lo:g.minMonths,hi});
  }
  return x.groups.some(g=>g.status==='official');
}
