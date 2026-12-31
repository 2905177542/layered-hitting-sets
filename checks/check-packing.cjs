'use strict';
// Offline, Node.js 18+. No libraries. Test the theorem by solving finite
// hitting problems, separately maximizing tau and the singleton count.
const assert=require('node:assert/strict');
function pc(x){let n=0;for(;x;x&=x-1)n++;return n;}
function hits(rows){
  if(!rows.length)return 0;
  let e=rows[0];for(const r of rows)if(pc(r)<pc(e))e=r;
  let best=Infinity;
  for(let m=e;m;m&=m-1){const b=m&-m;
    best=Math.min(best,1+hits(rows.filter(z=>!(z&b))));
  }
  return best;
}
// Generate the actual traces before identifying equal images.
function demand(rows,D,J,images){
  let forced=0;const req=[];
  for(let i=0;i<J.length;i++)for(let t=0;t<rows.length;t++)if(J[i]&(1<<t)){
    const tr=D&rows[t];if(!tr)continue;
    let h=0;
    for(let a=tr;a;a&=a-1)h|=1<<images[i][31-Math.clz32(a&-a)];
    if(pc(tr)===1)forced|=h;
    req.push(h);
  }
  return [hits(req),pc(forced)];
}
function layout(n,d,s){
 const J=Array(d).fill(0);
 for(let t=0;t<n;t++){let r=1+s%((1<<d)-1);s=Math.floor(s/((1<<d)-1));
   for(let i=0;i<d;i++)if(r&(1<<i))J[i]|=1<<t;}
 return J;
}
function packing(n,J){
 // All spans with missing endpoints and an observed interior point.
 const dp=[0];let ell=0;
 for(let r=0;r<n;r++){
  ell=Math.max(ell,J.filter(j=>!(j&(1<<r))).length);
  let ans=dp[r];
  for(let p=0;p<r-1;p++)for(const j of J){
   if(j&((1<<p)|(1<<r)))continue;
   const interior=(1<<r)-(1<<(p+1));
   if(j&interior)ans=Math.max(ans,1+dp[p]);
  }
  dp.push(ans);
 }
 // Independent implementation of earliest-finish packing.
 const last=J.map(_=>-1),take=[];let end=-1;
 for(let r=0;r<n;r++)for(let i=0;i<J.length;i++)if(!(J[i]&(1<<r))){
  if(last[i]>end&&last[i]+1<r){take.push([last[i],r,i]);end=r}
  last[i]=r;
 }
 assert.equal(dp[n],take.length);
 return {ell,take};
}
function witness(n,J,take){
 // Actual position maps of the lower bound, not a sum of block values.
 const rows=Array(n).fill(0),maps=J.map(_=>[]);
 take.forEach(([p,r,i],z)=>{
   for(let t=p;t<r;t++)rows[t]|=1<<(2*z);
   for(let t=p+1;t<=r;t++)rows[t]|=1<<(2*z+1);
   for(let j=0;j<J.length;j++){
     const a=4*z+(i===j?2:0);maps[j].push(a,a+1);
   }
 });
 let W=0,B=0;
 for(let d=0;d<1<<(2*take.length);d++){
  const [w,b]=demand(rows,d,J,maps);W=Math.max(W,w);B=Math.max(B,b);
 }
 assert.equal(W,3*take.length);assert.equal(B,2*take.length);
}
let tests=0,patterns=0,constructions=0;
function small(n,d){
 const rows=Array(n).fill(0);let m=0;
 for(let a=0;a<n;a++)for(let b=a;b<n;b++){
  for(let t=a;t<=b;t++)rows[t]|=1<<m;
  m++;
 }
 const len=1<<m;
 const cap=2**d-1;const gapCounts={};
 // Use direct recursion on the demand masks with three choices of maps.
 for(let s=0;s<cap**n;s++){
  const J=layout(n,d,s),{ell,take}=packing(n,J);
  patterns++;const M=take.length;
  if(M){witness(n,J,take);constructions++}
  for(const step of [m,1,0]){
   assert((d-1)*step+m<=30);
   const maps=J.map((_,i)=>Array.from({length:m},(_,x)=>i*step+x));
   const W=new Uint8Array(len),B=new Uint8Array(len);
   for(let D=1;D<len;D++)[W[D],B[D]]=demand(rows,D,J,maps);
   for(let f=1;f<len;f<<=1)for(let A=f;A<len;A++)if(f&A){
     W[A]=Math.max(W[A],W[A^f]);B[A]=Math.max(B[A],B[A^f]);
   }
   let peak=0;
   for(let A=0;A<len;A++){
     const g=W[A]-B[A];peak=Math.max(peak,g);
     const t=Math.min(M,pc(A)>>1);
     assert(g>=0&&g<=Math.min(ell,d>>1)*t);
     if(!step)assert.equal(g,0);
   }
   if(step===m&&ell<=1)assert.equal(peak,M);
   if(step===m)gapCounts[peak]=(gapCounts[peak]||0)+1;
   tests+=len;
  }
 }
 console.log({n,d,layouts:cap**n,distinctImageMaxima:gapCounts});
}
for(const [d,N] of [[2,4],[3,4],[4,3]])for(let n=1;n<=N;n++)small(n,d);
console.log({tests,patterns,constructions});
let long=0;
for(let s=0;s<7**6;s++){
 const J=layout(6,3,s),{take}=packing(6,J);
 if(take.length){witness(6,J,take);long++;}
}
console.log({sixRowsThreeLayers:7**6,nonemptyPackingsChecked:long});
for(let d=2;d<=10;d++)for(let q=1;q<=(d>>1);q++){
 const J=Array.from({length:d},(_,i)=>i<q?2:7);
 const maps=J.map((_,i)=>[2*i,2*i+1]);let W=0,B=0;
 for(let D=0;D<4;D++){
   const [w,b]=demand([1,3,2],D,J,maps);W=Math.max(W,w);B=Math.max(B,b)
 }
 assert.equal(W,2*d-q);assert.equal(B,2*(d-q));assert.equal(W-B,q);
 if(d===4&&q===2)console.log({fourLayerCounterexample:{W,B,M:packing(3,J).take.length}});
}
// Example 3.2. Rows {a},{a,b},{b}, and observed sets {1,2},{2,3},{2}.
for(const [label,maps,expected] of [
 ['distinct',[[0,1],[2,3],[4,5]],[3,3]],
 ['shared',[[0,1],[0,1],[2,3]],[3,2]]]){
 let W=0,B=0;
 for(let D=0;D<4;D++){
   const [w,b]=demand([1,3,2],D,[3,6,2],maps);W=Math.max(W,w);B=Math.max(B,b);
 }
 assert.deepEqual([W,B],expected);console.log({example:'3.2',label,W,B});
}
console.log('All checks passed.');
