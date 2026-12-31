'use strict';
// Usage: node run-checks.cjs
const {execFileSync}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const names=['verify-path','pair-gap','layouts','small-lines','edge-labels','word','graph','weight-sets','chains','partitions','verify','check-packing'];
function normalize(s){return s.replace(/\r/g,'').trim();}
for (const name of names){
 const args=[join(__dirname,'checks',name+'.cjs')];
 if(name==='verify')args.push('16');
 const out=execFileSync(process.execPath,args,{encoding:'utf8',env:{...process.env,FORCE_COLOR:'0'}});
 const prior=readFileSync(join(__dirname,'checks',name+'.txt'),'utf8');
 if (normalize(out)!==normalize(prior)) {
   console.error(out);
   throw new Error('Printed output differs from the reference for '+name+'. Check Node version and output formatting.');
 }
 console.log('PASS '+name);
}
console.log('All 12 programs matched the reference output.');
