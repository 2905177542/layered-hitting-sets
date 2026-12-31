'use strict';
// Node.js 18 or later, standard library only. Run: node verify.cjs [16]
const assert = require('node:assert/strict');
const limit = +(process.argv[2] || 16);
assert(Number.isInteger(limit) && limit>=8 && limit<=18);
function bound(n,L) {
 if(n<L)return 0;
 if(L<=2)return n;
 const T=L+1, h=Math.floor((n+2)/T), r=(n+2)%T;
 return h===1 ? Math.min(4,r+1) : 4*h-4+Math.min(r,4);
}
function base(n,L){return 2*Math.floor(n/(L+1))+(n%(L+1)===L?1:0)}
function worst(n,L,parity) {
 const T=L+1,h=Math.floor((n+2)/T),r=(n+2)%T;
 let D=[];
 if(n<L) D=[];
 else if(L===1)D=Array.from({length:n+1},(_,i)=>i);
 else if(L===2)for(let j=0;j<=n;j+=2)D.push(j);
 else if(h===1)D=r===1?(parity===0?[0,n]:[1]):[1,L+1];
 else{
  let z=Array.from({length:2*h},(_,i)=>i%2===0?2:T-2);
  if(r<=2){if(r>=1)z[0]++;if(r===2)z[z.length-1]++}
  else {z.push(r-1);z[0]++}
  let a=-1;for(const step of z.slice(0,-1)){a+=step;D.push(a)}
  assert.equal(a+z.at(-1),n+1);
 }
 if(L>=3 && parity!==undefined && D.length%2!==parity)D.unshift(0);
 return D;
}
function word(n,D){
 const a=[0],s=new Set(D);
 for(let j=0;j<=n;j++)a.push(a[j]^Number(s.has(j)));
 return a;
}
// From the literal copying rule, without the gap bounds.
function demands(a,L,all=false){
 const n=a.length-2,q=[];
 for(let w=L;w<=(all?n:L);w++)for(let s=1;s+w-1<=n;s++)for(const dir of [-1,1]){
  let m=0;
  for(let i=s;i<s+w;i++)if(a[i]!==a[i+dir])m|=1<<(i-1);
  if(m)q.push(m)
 }
 return q;
}
function pop(z){let s=0;while(z){z&=z-1;s++}return s}
function exact(q) {
 let must=0;
 for(const x of q)if((x&(x-1))===0)must|=x;
 const cand=q.filter(x=>!(x&must));
 function rec(chosen){
  let best=0,bits=Infinity;
  for(const x of cand)if(!(chosen&x)){
   const z=pop(x);if(z<bits){bits=z;best=x;if(z===2)break}
  }
  if(!best)return 0;
  let k=Infinity;
  for(let t=best;t;t&=t-1){k=Math.min(k,1+rec(chosen|(t&-t)));if(k===1)break}
  return k;
 }
 return pop(must)+rec(0);
}
function masks(q,n){
 let ans=n;for(let j=0;j<(1<<n);j++)if(pop(j)<ans&&q.every(x=>x&j))ans=pop(j);
 return ans;
}
// A constructive certificate covers every nonempty transition window.
function upper(d,n,L) {
 const q=[];
 for(let j=0;j<=n-L+1;j++){
  const w=((1<<L)-1)<<j;
  if(d&w)q.push(d&w)
 }
 let marks=d;
 for(let k=1;k<(1<<(n+1));k*=2)if(marks&k&&q.every(x=>x&(marks^k)))marks^=k;
 let checks=(marks|(marks>>>1))&((1<<n)-1);
 // Check i is bit i-1; q contributes q and q+1.
 const E=[];for(let i=0;i<=n;i++)if(marks&(1<<i))E.push(i);
 if(E.length>=2){
  if(E[1]===L&&E[0]>0)checks&=~(1<<(E[0]-1));
  if(E.at(-2)===n-L&&E.at(-1)<n)checks&=~(1<<E.at(-1))
 }
 return checks
}
function small(){
 let strings=0,tests=0,tiny=0,params=0;
 for(let n=1;n<=limit;n++){
  const peak=new Array(n+1).fill(0),per=[new Array(n+1).fill(0),new Array(n+1).fill(0)];
  for(let d=0;d<2**(n+1);d++){
   const a=[0];for(let i=0;i<=n;i++)a.push(a.at(-1)^((d>>>i)&1));
   strings++;
   for(let L=1;L<=n;L++){
    const q=demands(a,L);const v=exact(q),cert=upper(d,n,L);
    assert(q.every(x=>x&cert));assert(pop(cert)<=bound(n,L));
    if(n<=8){assert.equal(v,masks(demands(a,L,true),n));tiny++}
    peak[L]=Math.max(peak[L],v);per[a.at(-1)][L]=Math.max(per[a.at(-1)][L],v);tests++;
   }
  }
  for(let L=1;L<=n;L++){
   assert.equal(peak[L],bound(n,L));params++;
   if(L>=3)for(let t=0;t<2;t++)assert.equal(per[t][L],peak[L]);
  }
  console.log('n =',n,'maxima for L=1..n',peak.slice(1).join(' '));
 }
 console.log({strings,tests,tiny,params});
}
function construction(){
 let cases=0;
 for(let n=3;n<=240;n++)for(let L=3;L<=n;L++){
  if(n>=L+3)assert.equal(bound(n,L),base(n,L)+base(n-2,L));
  for(let parity=0;parity<=1;parity++){
   const D=worst(n,L,parity);const a=word(n,D);assert.equal(a.at(-1),parity);
   // Collect all singleton requirements, then a disjoint 2-point requirement if needed.
   const singleton=new Set(),extra=[];
   for(let s=1;s<=n-L+1;s++)for(let t of [-1,1]){
    let count=0,u,v;
    for(let j=s;j<s+L;j++)if(a[j]!==a[j+t]){v=u;u=j;if(++count>2)break}
    if(count===1)singleton.add(u);if(count===2)extra.push([u,v])
   }
   const lower=singleton.size+Number(extra.some(p=>p.every(x=>!singleton.has(x))));
   assert.equal(lower,bound(n,L),'construct '+n+' '+L+' '+parity);
   cases++;
  }
 }
 console.log({constructedWithEndpointParity:cases});
}
if(require.main===module){small();construction();console.log('All checks passed.')}
module.exports={word,worst,bound,demands,exact};
