'use strict';
// Node >=18. All intervals on a line of n tests. Every subfamily,
// every activation and all 3^n two-layer observation patterns are included.
const assert=require('node:assert/strict');
function size(x){let z=0;for(;x;x&=x-1)z++;return z}
function members(M){let z=[];for(;M;M&=M-1)z.push(M&-M);return z}
function packing(n,U){
 // independent recurrence: stop before r, or choose the last interval [p,r]
 const dp=[0];
 for(let r=0;r<n;r++){
  let ans=dp[r];
  for(let p=0;p+2<=r;p++)for(const missing of U){
   if(!(missing&(1<<p)) || !(missing&(1<<r)))continue;
   for(let t=p+1;t<r;t++)if(!(missing&(1<<t)))ans=Math.max(ans,1+dp[p]);
  }
  dp.push(ans);
 }
 return dp[n];
}
function minhit(rows){
 if(!rows.length)return 0;
 let e=rows[0];for(const y of rows)if(size(y)<size(e))e=y;
 let best=Infinity;
 for(const b of members(e))best=Math.min(best,1+minhit(rows.filter(z=>!(z&b))));
 return best;
}
let layouts=0,cases=0;
for(let n=1;n<=4;n++){
 const row=Array(n).fill(0);let m=0;
 for(let p=0;p<n;p++)for(let q=p;q<n;q++){
  for(let j=p;j<=q;j++)row[j]|=1<<m;
  m++;
 }
 const N=1<<m;
 const hist=[{},{},{}];
 for(let layout=0;layout<3**n;layout++){
  const U=[0,0];
  for(let t=0;t<n;t++){
   const code=Math.floor(layout/3**t)%3;
   if(code!==2)U[code]|=1<<t;
  }
  const opt=packing(n,U);layouts++;
  let idx=0;
  for(const shift of [m,1,0]){
   const W=new Uint8Array(N),B=new Uint8Array(N);
   // First compute the definition for a fixed active D. Position f_i(x)=x+i*shift.
   for(let D=1;D<N;D++){
    const req=[];let force=0;
    for(let i=0;i<2;i++)for(let t=0;t<n;t++)if(!(U[i]&(1<<t))){
     const trace=row[t]&D;if(!trace)continue;
     const pos=trace<<(i*shift);req.push(pos);
     if(size(trace)===1)force|=pos;
    }
    W[D]=minhit(req);B[D]=size(force);
   }
   // Now maximize the two quantities separately on all subsets D of each family.
   for(let b=1;b<N;b*=2)for(let A=0;A<N;A++)if(A&b){
    W[A]=Math.max(W[A],W[A^b]);B[A]=Math.max(B[A],B[A^b]);
   }
   let maxgap=0;
   for(let A=0;A<N;A++){
    const gap=W[A]-B[A];assert(gap>=0&&gap<=opt);
    maxgap=Math.max(maxgap,gap);
   }
   if(shift===m)assert.equal(maxgap,opt);
   if(shift===0)assert.equal(maxgap,0);
   const key=opt+'->'+maxgap;
   hist[idx][key]=(hist[idx][key]||0)+1;idx++;cases+=N;
  }
 }
 console.log(n,'T, optimal gap -> attained maximum (separate, shift by 1, identical)',JSON.stringify(hist));
}
console.log({layouts,cases});
// Two six-row examples. Compute W, B on the actual indicated four-column family.
for(const U of [[0b010101,0b101010],[0b000111,0b111000]]){
 const objects=[0b000011,0b000110,0b011000,0b110000];
 let W=0,B=0;
 for(let D=0;D<16;D++){
  let s=0,z=[];
  for(let i=0;i<2;i++)for(let t=0;t<6;t++)if(!(U[i]&(1<<t))){
   let mask=0;
   for(let x=0;x<4;x++)if((D&(1<<x))&&(objects[x]&(1<<t)))mask|=1<<(x+4*i);
   if(mask)z.push(mask);
   if(size(mask)===1)s|=mask;
  }
  W=Math.max(W,minhit(z)); B=Math.max(B,size(s));
 }
 assert.equal(W-B,packing(6,U));console.log({U,W,B,gap:W-B});
}
