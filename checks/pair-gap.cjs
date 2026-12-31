'use strict';
// All possible sets of trace types in each layer (x, y, xy), not just
// intervals. Maps are arbitrary partitions of 2d labeled slots. For each map
// enumerate all sets H of physical positions. Minima are shared across
// signatures by a superset transform; no packing or cost formula is used.
const assert=require('node:assert/strict');
const size=n=>{let r=0;for(;n;n&=n-1)r++;return r};
function maps(n,visit){
 const a=[0];
 function next(k){
  if(a.length===n){visit(a,k);return}
  for(let j=0;j<=k;j++){a.push(j);next(Math.max(j+1,k));a.pop()}
 }
 next(1);
}
function audit(d){
 const N=1<<(3*d), cases=[],best=new Int8Array(N),bestInj=new Int8Array(N),sep=new Int8Array(N);
 for(let sig=0;sig<N;sig++){
  let sx=0,sy=0,priv=0,p=0,q=0,k=0;
  for(let i=0;i<d;i++){
   const t=(sig>>3*i)&7;
   // t is a set of row types, one bit each for x, y and xy.
   if(t&5)sx|=1<<(3*i);
   if(t&6)sy|=2<<(3*i);
   priv|=(t&3)<<(3*i);
   p+=t&1;q+=(t>>1)&1;k+=+(t===4);
  }
  if(sx&&sy)cases.push({sig,sx,sy,priv,p,q,k});
 }
 const mcost=new Uint8Array(N), image=new Uint16Array(N);
 let count=0,injective=0;
 maps(2*d,(f,n)=>{
  count++;
  let inj=true;const R=[];
  for(let i=0;i<d;i++){
   const x=1<<f[2*i],y=1<<f[2*i+1];
   R.push(x,y,x|y);if(x===y)inj=false;
  }
  if(inj)injective++;
  mcost.fill(255);
  for(let h=0;h<1<<n;h++){
   let report=0;
   for(let j=0;j<R.length;j++)if(R[j]&h)report|=1<<j;
   mcost[report]=Math.min(mcost[report],size(h));
  }
  for(let b=1;b<N;b<<=1)for(let u=0;u<N;u+=2*b)for(let s=u;s<u+b;s++)
   mcost[s]=Math.min(mcost[s],mcost[s+b]);
  for(let a=1;a<N;a++)image[a]=image[a&(a-1)]|R[31-Math.clz32(a&-a)];
  for(const {sig,sx,sy,priv} of cases){
   const W=Math.max(mcost[sig],mcost[sx],mcost[sy]);
   const B=Math.max(size(image[priv]),size(image[sx]),size(image[sy]));
   const gap=W-B;
   if(gap<0)throw Error('negative gap');
   best[sig]=Math.max(best[sig],gap);
   if(inj)bestInj[sig]=Math.max(bestInj[sig],gap);
   if(n===2*d)sep[sig]=gap;
  }
 });
 let improved=0;const hist={};
 for(const {sig,p,q,k} of cases){
  const answer=Math.min(p,q,k);
  assert.equal(best[sig],answer);assert.equal(bestInj[sig],answer);
  if(best[sig]>sep[sig])improved++;
  hist[answer]=(hist[answer]||0)+1;
 }
 console.log(JSON.stringify({d,signatures:cases.length,maps:count,injective,
   combinations:cases.length*count,improvedBySharing:improved,hist}));
}
for(let d=2;d<=4;d++)audit(d);
console.log('All checks passed.');
