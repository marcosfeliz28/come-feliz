import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isUpperLimit} from './UpperLimit.proposal.ts';
const ok=new Set(['ods.od.nih.gov']);
const source={name:'NIH ODS',url:'https://ods.od.nih.gov/table'};
const magnesium={status:'official',nutrient:'magnesium',unit:'mg/day',scope:'supplements-and-medications',source,groups:[
 {status:'not-established',minMonths:0,maxMonths:11,stage:'general'},
 {status:'official',value:65,minMonths:12,maxMonths:47,stage:'general'},
 {status:'official',value:350,minMonths:108,stage:'general'},
 {status:'official',value:350,minMonths:168,maxMonths:611,stage:'pregnancy'}]};
const check=x=>isUpperLimit(x,ok);
test('valid grouped supplemental UL, separately from stage-specific overlap',()=>assert.ok(check(magnesium)));
test('no UL / unknown / not applicable do not carry a number',()=>{for(const status of ['not-established','not-verified','not-applicable']){assert.ok(check({status,scope:'total-intake',source}));assert.equal(check({status,value:0,scope:'total-intake',source}),false);}});
test('disallows non-dose shape, unknown keys, URL tricks',()=>{for(const url of ['http://ods.od.nih.gov/','https://ods.od.nih.gov.evil.test/','https://user@ods.od.nih.gov/','https://ods.od.nih.gov:77/'])assert.equal(check({...magnesium,source:{...source,url}}),false);assert.equal(check({...magnesium,referenceFDA:400}),false);});
test('disallows reverse/overlapping ranges within stage or non-numeric values',()=>{const base=magnesium.groups[1];for(const fix of [{minMonths:47,maxMonths:12},{minMonths:1},{value:0},{value:Infinity},{value:'65'},{status:'not-established'}])assert.equal(check({...magnesium,groups:[magnesium.groups[0],{...base,...fix}]}),false);});
test('official requires one official, caps groups, and rejects non-UL units',()=>{assert.equal(check({...magnesium,groups:[magnesium.groups[0]]}),false);assert.equal(check({...magnesium,groups:Array.from({length:31},()=>magnesium.groups[0])}),false);assert.equal(check({...magnesium,unit:'mg/kg/day'}),false);});
