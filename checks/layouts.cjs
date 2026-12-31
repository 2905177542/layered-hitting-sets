'use strict';
// Independent check for the question in the two-object proposition. Node.js 18+.
// T is a line, V[t] is a bit mask of layers seeing test t.
// Images are completely unrestricted. A restricted-growth string visits
// each possible equality relation on the eight tagged positions once.
const assert=require('node:assert/strict');
const size=x=>{let n=0;for(;x;x&=x-1)n++;return n};
function maps(n,visit){
 const a=[0];
 function rec(k){
  if(a.length===n){visit(a,k);return}
  for(let i=0;i<=k;i++){a.push(i);rec(Math.max(k,i+1));a.pop()}
 }
 rec(1);
}
function family(n){
 const out=[];
 for(let a=0;a<n;a++)for(let b=a;b<n;b++)out.push((2**(b+1)-2**a));
 return out;
}
function data(V,X){
 let traces=[];
 for(let D=1;D<1<<X.length;D++){
  const rows=new Set();
  for(let t=0;t<V.length;t++){
   let R=0;
   X.forEach((mask,j)=>{if((D>>j&1)&&(mask>>t&1))R|=1<<j});
   if(!R)continue;
   for(let i=0;i<4;i++)if(V[t]>>i&1)rows.add((R<<4)|i);
  }
  traces.push([...rows].sort((a,b)=>a-b));
 }
 return traces;
}
function calculate(traces,m,f,k){
 let W=0,B=0;
 for(const tr of traces){
  let forced=0;const demands=[];
  for(const u of tr){
   const r=u>>4,i=u&15;let mask=0;
   for(let j=0;j<m;j++)if(r>>j&1)mask|=1<<f[i*m+j];
   demands.push(mask);
   if(size(r)===1)forced|=mask;
  }
  B=Math.max(B,size(forced));
  let best=k;
  for(let H=0;H<1<<k;H++){
   if((H&forced)!==forced||size(H)>=best)continue;
   if(demands.every(c=>c&H))best=size(H);
  }
  W=Math.max(W,best);
 }
 return [W,B];
}
function score(V,x,y){
 let p=0,q=0,k=0;
 for(let j=0;j<V.length;j++){
  if(((x&~y)>>j)&1)p|=V[j];
  if(((y&~x)>>j)&1)q|=V[j];
  if(((x&y)>>j)&1)k|=V[j];
 }
 return Math.min(size(p),size(q),size(k&~(p|q)));
}
function check(V){
 const L=family(V.length),cache=new Map();
 let max=0,combos=0;const gaps=[];
 for(let p=0;p<V.length;p++)for(let r=p+2;r<V.length;r++){
  let I=0;for(let t=p+1;t<r;t++)I|=V[t];
  let label=I&~(V[p]|V[r]);
  if(label)gaps.push([p+1,r+1,[1,2,3,4].filter(i=>label>>(i-1)&1)]);
 }
 for(const x of L)for(const y of L)if(x<=y){
  const traces=data(V,[x,y]),key=JSON.stringify(traces);
  if(!cache.has(key)){
   let best=0,num=0;
   maps(8,(f,k)=>{const [W,B]=calculate(traces,2,f,k);best=Math.max(best,W-B);num++});
   assert.equal(num,4140);cache.set(key,best);
  }
  const cur=cache.get(key);assert.equal(cur,score(V,x,y));max=Math.max(cur,max);combos+=4140;
 }
 return {gaps,Delta2:max,combinations:combos,distinctTraceFamilies:cache.size};
}
const A=check([12,15,12]),B=check([4,15,8]);
assert.deepEqual(A.gaps,[[1,3,[1,2]]]);assert.deepEqual(A.gaps,B.gaps);
assert.equal(A.Delta2,2);assert.equal(B.Delta2,1);
console.log(JSON.stringify({A,B}));
const V=[6,1,12,2,5], C=check(V);
const [W,B3]=calculate(data(V,[3,14,24]),3,Array.from({length:12},(_,i)=>i),12);
assert.equal(C.Delta2,1);assert.equal(W,8);assert.equal(B3,6);
console.log(JSON.stringify({C,threeObjectExample:{W,B:B3,gap:W-B3}}));
console.log('All checks passed.');


// Pairs preserving all row and layer counts; each bit denotes one layer.
const D=check([3,13,1,2]),E=check([3,14,1,1]);
assert.deepEqual(D.gaps,E.gaps);
assert.deepEqual(D.gaps,[[1,3,[3,4]],[1,4,[3,4]]]);
assert.equal(D.Delta2,2);assert.equal(E.Delta2,1);
console.log(JSON.stringify({fourRows:{D,E}}));
