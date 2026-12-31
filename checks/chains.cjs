'use strict';
// Structured adversaries: 4 to 6 overlapping supports, hence 3 to 5
// consecutive residual edges. Reject layouts with any uncovered test.
const assert=require('node:assert/strict');
const bits=x=>{let a=0;while(x){x&=x-1;a++}return a};
function cover(pairs,sel){
 const u=pairs.find(x=>!(sel&x));
 if(!u)return bits(sel);
 const low=u&-u;return Math.min(cover(pairs,sel|low),cover(pairs,sel|(u^low)));
}
function pack(T){
 // dp for all possible spans terminating at the given point, not run detection
 const dp=[0];
 for(let r=0;r<T.length;r++){
  let best=dp[r],inside=0;
  for(let p=r-2;p>=0;p--){
   inside|=T[p+1];
   if(inside&~(T[p]|T[r]))best=Math.max(best,dp[p]+1);
  }
  dp.push(best);
 }
 return dp[T.length];
}
function run(m,d){
 const all=(1<<d)-1, D=(1<<m)-1, n=2*m-1;
 const maps=[
  (x,i)=>x+i*m,
  (x,i)=>x+i,
  (x,i)=>x,
  (x,i)=>(x*(i+2)+i)%7,
  (x,i)=>i<2?x:x+m,
  (x,i)=>(x%2)+2*i
 ];
 let count=0,positive=0,max=0,ge2=0,full=0;
 for(let priv=1;priv<all;priv++)for(let middle=1;middle<=all;middle++)for(let other=1;other<=all;other++){
  const T=Array.from({length:n},(_,j)=>j%2===0?priv:(j%4===1?middle:other));
  const J=Array.from({length:d},(_,i)=>T.filter(z=>z&(1<<i)).length);
  const M=pack(T);
  if(M<2)continue;
  const upper=Math.min(J.reduce((s,l)=>s+Math.floor((d-1)*(n-l)/d),0),
    Math.min(M,Math.floor(m/2))*Math.min(d>>1,d-Math.min(...T.map(bits))));
  for(const f of maps){
   let W=0,B=0,P=0;
   for(let A=1;A<=D;A++){
    let force=0,real=0;const pairs=[];
    for(let t=0;t<n;t++){
     const x=t>>1,y=x+(t%2);
     if(!(A&(1<<x|1<<y)))continue;
     for(let i=0;i<d;i++)if(T[t]&(1<<i)){
      const a=(A&(1<<x))?1<<f(x,i):0,b=(A&(1<<y))?1<<f(y,i):0;
      if(x===y||!a||!b)force|=a|b;
      if(bits(a|b)===1)real|=a|b;else pairs.push(a|b)
     }
    }
    W=Math.max(W,cover(pairs,real));B=Math.max(B,bits(force));P=Math.max(P,bits(real));
   }
   assert(B<=P&&P<=W&&W-B<=upper);
   count++;if(W>B)positive++;if(W-B>=2)ge2++;if(W-B===upper)full++;
   max=Math.max(max,W-B);
  }
 }
 return {m,d,count,positive,ge2,full,max}
}
for(let m of [4,5,6])for(let d of [3,4,5])console.log(JSON.stringify(run(m,d)));
console.log('All checks passed.');
