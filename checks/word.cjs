'use strict';
// Probe model: a probe can compare only the same site of the two words.
// Enumerate the CORRUPTED words and every probe set, with no use of
// privacy or of shortest-window sufficiency to compute the optimum.
const assert=require('node:assert/strict');
const pop=n=>{let c=0;while(n){n&=n-1;c++}return c};
function value(n,L){
 if(L<=2)return n;
 const h=Math.floor((n+2)/(L+1)),r=n+2-h*(L+1);
 return h===1?Math.min(4,r+1):4*h-4+Math.min(4,r);
}
function literal(word){
 const n=word.length-2,M=1<<n;
 const longestUndetected=new Uint8Array(M);
 for(let a=1;a<=n;a++)for(const step of [-1,1]){
  let P=0;
  for(let b=a;b<=n;b++){
   if(word[b]!==word[b+step])P|=1<<(b-1);
   if(P)longestUndetected[P]=Math.max(longestUndetected[P],b-a+1);
  }
 }
 // For any uninspected set U tabulate the longest changed segment whose
 // entire discrepancy mask is a subset of U. This ranges over all lengths.
 for(let s=1;s<M;s*=2)for(let u=0;u<M;u++)if(s&u)
   longestUndetected[u]=Math.max(longestUndetected[u],longestUndetected[u^s]);
 const ans=Array(n+1).fill(n);
 for(let u=0;u<M;u++){
  const L=1+longestUndetected[u];
  if(L<=n)ans[L]=Math.min(ans[L],n-pop(u));
 }
 for(let l=2;l<=n;l++)ans[l]=Math.min(ans[l],ans[l-1]);
 return ans;
}
let words=0,pairs=0,guardValues=0;
for(let n=1;n<=12;n++){
 const per=Array.from({length:2},()=>Array(n+1).fill(0));
 for(let i=0;i<1<<(n+1);i++){
  const w=[0];for(let j=0;j<=n;j++)w.push((i>>j)&1);
  const ans=literal(w);words++;pairs+=n;
  for(let L=1;L<=n;L++)per[w[n+1]][L]=Math.max(per[w[n+1]][L],ans[L]);
 }
 for(const p of per)for(let L=1;L<=n;L++){assert.equal(p[L],value(n,L));guardValues++}
}
console.log({words,pairs,guardValues});
// Alternative model allowing copy self-comparison, over a four-letter
// alphabet. Four letters realize every equality pattern on the four sites.
let worstA=0,worstB=0,instances=0;
for(let i=0;i<256;i++){
 const w=[i&3,(i>>2)&3,(i>>4)&3,i>>6],actual=w.slice(1,3);
 const err=[w.slice(0,2),w.slice(2)].filter(t=>t[0]!==actual[0]||t[1]!==actual[1]);
 const one=[0,1].some(j=>err.every(e=>e[j]!==actual[j]));
 const extra=err.every(t=>(t[0]===t[1])!==(actual[0]===actual[1]));
 if(!one&&extra)instances++;
 if(err.length){worstA=Math.max(worstA,one?1:2);worstB=Math.max(worstB,(one||extra)?1:2)}
}
assert(worstA===2&&worstB===1);console.log({worstA,worstB,instances});
const alt=[0,1,0,1,0,1,0,1,0,1,0,1,0,1];assert.equal(literal(alt)[3],4);
console.log('Alternating n=12,L=3 needs 4 probes. All checks passed.');
