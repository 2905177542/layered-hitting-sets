'use strict';
// Node >= 18, no packages. This independently enumerates equality relations
// on image slots, then evaluates every possible choice of physical probes.
const assert=require('node:assert/strict');
function pc(t){let n=0;while(t){t&=t-1;n++}return n}
function bitset(n){return (1<<n)-1}
function eachPartition(n,cb) {
 const a=[0];
 function add(k) {
  if(a.length===n){cb(a,k);return}
  for(let v=0;v<=k;v++){a.push(v);add(Math.max(k,v+1));a.pop()}
 }
 add(1);
}
function tuples(s,m,h=[]){
 if(!m)return [h];
 let z=[];for(let j=0;j<s.length;j++)z.push(...tuples(s.slice(j),m-1,[...h,s[j]]));
 return z;
}
function interval(mask) {let q=mask/(mask&-mask);return !(q&(q+1))}
function types(n,d,m,onlyIntervals) {
 const T=bitset(n),D=bitset(m);
 let support=[];for(let z=1;z<=T;z++)if(!onlyIntervals||interval(z))support.push(z);
 const families=tuples(support,m),keys=new Map(),pat=[];
 // List each ordered observation pattern. Enumerate actual disjoint spans,
 // no use of the manuscript's greedy algorithm, reduction, or matchings.
 for(let idx=0;idx<bitset(d)**n;idx++){
  let q=idx,J=Array(d).fill(0),ell=0;
  for(let t=0;t<n;t++){
   const seen=1+q%bitset(d);q=Math.floor(q/bitset(d));ell=Math.max(ell,d-pc(seen));
   for(let i=0;i<d;i++)if(seen&(1<<i))J[i]|=1<<t;
  }
  const segments=new Set();
  for(const y of J)for(let p=0;p<n;p++)for(let r=p+2;r<n;r++){
   const span=bitset(r+1)^bitset(p);
   if(!(y&((1<<p)|(1<<r)))&&(y&span))segments.add(span);
  }
  let M=0;
  function pack(used,k){M=Math.max(M,k);for(const z of segments)if(!(used&z))pack(used|z,k+1)}
  pack(0,0);
  const budget=J.reduce((a,j)=>a+Math.floor((d-1)*(n-pc(j))/d),0);
  const upper=Math.min(budget,Math.min(ell,d>>1)*Math.min(M,m>>1));
  const model={J:idx,upper,M,ell,budget,cases:[]};pat.push(model);
  for(const A of families){
   const all=[];
   for(let t=0;t<n;t++){
    let obj=0;for(let x=0;x<m;x++)if(A[x]&(1<<t))obj|=1<<x;
    all.push(obj);
   }
   // Signature indexed by activation. Bits identify (layer, nonempty trace).
   const code=[];
   for(let u=1;u<=D;u++){
    let sig=0;
    for(let i=0;i<d;i++)for(let t=0;t<n;t++){
     const row=all[t]&u;
     if((J[i]&(1<<t))&&row)sig|=1<<(i*D+row-1);
    }
    code.push(sig)
   }
   const key=code.join(',');
   if(!keys.has(key))keys.set(key,{code,freq:0,cap:Infinity,peak:0,alt:0,inject:0});
   let rec=keys.get(key);rec.freq++;
   rec.cap=Math.min(rec.cap,onlyIntervals?upper:budget);
   model.cases.push(rec);
  }
 }
 return {keys:[...keys.values()],families:families.length,pat};
}
function check(n,d,m,onlyIntervals){
 const {keys,families,pat}=types(n,d,m,onlyIntervals);
 const D=bitset(m),K=d*D,N=1<<K;
 const cost=new Uint8Array(N), intersection=new Uint16Array(N),before=new Uint16Array(N);
 let parts=0,changed=0;
 eachPartition(d*m,(f,s)=>{
  parts++;
  let row=[],single=[];
  for(let i=0;i<d;i++)for(let u=1;u<=D;u++){
   let z=0;for(let j=0;j<m;j++)if(u&(1<<j))z|=1<<f[i*m+j];
   row.push(z);single.push(pc(u)===1?z:0);
  }
  cost.fill(255);intersection.fill(bitset(s));
  // For every probe set tabulate exactly which demands it hits.
  for(let h=0;h<1<<s;h++){
   let tab=0;for(let j=0;j<K;j++)if(h&row[j])tab|=1<<j;
   cost[tab]=Math.min(cost[tab],pc(h));intersection[tab]&=h;
  }
  // A set meeting extra demands is feasible as well. Min and intersection
  // range over all feasible sets, not only optimum solutions.
  for(let b=1;b<N;b<<=1)for(let k=0;k<N;k+=2*b)for(let a=k;a<k+b;a++){
   if(cost[a+b]<cost[a])cost[a]=cost[a+b];intersection[a]&=intersection[a+b]
  }
  for(let a=1;a<N;a++)before[a]=before[a&(a-1)]|single[31-Math.clz32(a&-a)];
  for(const rec of keys){
   let W=0,B=0,F=0;
   for(const a of rec.code){
    W=Math.max(W,cost[a]);B=Math.max(B,pc(before[a]));F=Math.max(F,pc(intersection[a]));
   }
   if(B>F||F>W||W-B>rec.cap||W===255)throw Error(JSON.stringify({W,B,F,rec,f}));
   if(F!==B)changed+=rec.freq;
   rec.peak=Math.max(rec.peak,W-B);rec.alt=Math.max(rec.alt,W-F);
   if(s===d*m)rec.inject=Math.max(rec.inject,W-B);
  }
 });
 let tight=0,different=0;
 if(onlyIntervals)for(const z of pat) {
  const peak=Math.max(...z.cases.map(c=>c.peak)),alt=Math.max(...z.cases.map(c=>c.alt));
  const sep=Math.max(...z.cases.map(c=>c.inject)),want=Math.min(z.M,m>>1);
  if(peak<want||alt<want||peak>z.upper)throw Error('interval gap');
  if(z.ell<=1&&sep!==want)throw Error('disjoint omissions');
  if(peak===z.upper)tight++;
  if(peak>sep)different++;
 }
 return {n,d,m,onlyIntervals,layouts:pat.length,families,partitions:parts,
  cases:pat.length*families*parts,compressedSignatures:keys.length,
  BdiffersFromPhysical:changed,tightUpperLayouts:onlyIntervals?tight:null,
  sharingIncreasesBestGap:onlyIntervals?different:null};
}
const output=[];
for(const v of [[3,2,3,false],[4,2,3,true],[4,3,2,true],[3,4,2,true]]){
 const info=check(...v);output.push(info);console.log(JSON.stringify(info));
}
console.log('All checks passed.');
