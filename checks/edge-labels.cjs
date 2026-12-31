'use strict';
// Verify the identity of Section 7 one layer at a time. Any layer can be
// paired with another observing all rows. Private rows are global.
const assert=require('node:assert/strict');
const bits=x=>{const b=[];for(;x;x&=x-1)b.push(x&-x);return b};
const index=x=>31-Math.clz32(x);
let families=0,tests=0,edges=0;
for(let n=1;n<=8;n++){
 const intervals=[];for(let a=0;a<n;a++)for(let b=a;b<n;b++)intervals.push((2<<b)-(1<<a));
 const Q=[];
 function visit(start){
   const D=Q.map((x,i)=>Q.reduce((a,y,j)=>i===j?a:a&~y,x));
   // The property is hereditary: an interval without a private point
   // cannot recover it by adding another interval.
   if(D.some(x=>x===0))return;
   families++;
   for(let i=0;i<Q.length;i++)for(let j=i+1;j<Q.length;j++){
     const shared=Q[i]&Q[j];if(!shared)continue;
     const a=bits(D[i]),b=bits(D[j]);
     for(let J=0;J<(1<<n);J++){
       // Residual demand according to the actual traces in the layer.
       const actual=!!(J&shared)&&!(J&(D[i]|D[j]));
       // Prediction using just interval endpoints and the layer's gap list.
       const predicted=a.every(p=>b.every(r=>{
          assert(index(p)<index(r));
          const middle=r-2*p; // mask of rows strictly between p and r
          return !(J&(p|r))&&!!(J&middle);
       }));
       assert.equal(actual,predicted);tests++;edges+=Number(actual);
     }
   }
   for(let i=start;i<intervals.length;i++){
    Q.push(intervals[i]);visit(i+1);Q.pop();
   }
 }
 visit(0);
 console.log(JSON.stringify({throughOrder:n,families,tests,edges}));
}
console.log('All label identities passed.');
