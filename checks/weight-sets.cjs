'use strict';
// Independent finite tests. No use of a residual-demand theorem to compute
// either optimum. All weights below are integers, including rescaled palettes.
const assert=require('node:assert/strict');
const bit=x=>1<<x;
function count(v){let n=0;while(v){v&=v-1;n++}return n}
function allCosts(A,m){
 const out=[];
 function visit(w){if(w.length<m){for(const a of A)visit([...w,a]);return}
 const c=[0];for(let x=1;x<bit(m);x++)c.push(c[x&(x-1)]+w[31-Math.clz32(x&-x)]);
 out.push(c)}
 visit([]);return out;
}
// For a fixed active set enumerate every local hitting set, including
// supersets. Costs add since tagged positions are disjoint.
function traces(rows,D,m){
 const T=rows.map(r=>r&D).filter(Boolean);
 let forced=0;
 for(const t of T)if(count(t)===1)forced|=t;
 const feasible=[];
 for(let h=0;h<bit(m);h++)if(T.every(t=>t&h))feasible.push(h);
 return {forced,feasible,miss:T.filter(t=>!(t&forced))};
}
function table(rows,m){
 return Array.from({length:bit(m)},(_,D)=>traces(rows,D,m));
}
function optimize(info,w){
 const h=info.length, v=new Uint16Array(2*h);
 for(let D=0;D<h;D++){
  let best=65535;
  for(const set of info[D].feasible)if(w[set]<best)best=w[set];
  v[2*D]=best;v[2*D+1]=w[info[D].forced];
 }
 return v;
}
function pair(u,v){
 let W=0,B=0;
 for(let x=0;x<u.length;x+=2){W=Math.max(W,u[x]+v[x]);B=Math.max(B,u[x+1]+v[x+1])}
 return [W,B];
}
function census(){
 const layers=Array.from({length:128},(_,i)=>table([1,2,3,4,5,6,7].filter(r=>i&bit(r-1)),3));
 let failures=0;
 const expected=Array.from({length:128},()=>new Uint8Array(128));
 for(let i=0;i<128;i++)for(let j=0;j<128;j++){
  let fails=false,pairExists=false;
  for(let D=0;D<8;D++){
   const a=layers[i][D],b=layers[j][D];
   if((a.forced|b.forced)!==D)continue;
   for(const tr of [...a.miss,...b.miss]){fails=true;if(count(tr)===2)pairExists=true}
  }
  assert.equal(fails,pairExists);
  failures+=Number(fails);expected[i][j]=Number(fails);
 }
 console.log('All two-layer, three-object systems:',128**2,'violations:',failures);
 for(const A of [[0,1],[1,2],[0,1,2],[0,1000,1001],[0,1,1000],[1,8,17]]){
  let found=0;
  const costs=allCosts(A,3);
  const pre=layers.map(L=>costs.map(w=>optimize(L,w)));
  for(let i=0;i<128;i++)for(let j=0;j<128;j++){
   let detected=false;
   for(const u of pre[i])for(const v of pre[j]){
    const [W,B]=pair(u,v);assert(W>=B);
    if(W>B)detected=true;
   }
   if(!expected[i][j])assert(!detected);
   if(A.length===3&&A[0]===0)assert.equal(+detected,expected[i][j]);
   found+=+detected;
  }
  console.log({A,costVectors:A.length**6,found,missed:failures-found});
 }
}
// Rows in the lower-bound construction, including h dummy objects.
// Enumerate all distinct layer-1 and layer-2 position weights.
// No weight is needed on (2,z) or (2,u) because their objects are absent there.
function hard(h,A){
 const m=h+3,U=bit(m)-8;
 const masks=Array.from({length:h},(_,j)=>bit(j+3));
 const f=table([U|3,5,6,4,...masks],m);
 const g=table([1,2],m);
 const T=allCosts(A,2).map(w=>optimize(g,Array.from({length:bit(m)},(_,i)=>w[i&3])));
 let peak=0,hit=0,observed=null;
 for(const w of allCosts(A,m)){
  const u=optimize(f,w);
  for(const v of T){
   const [W,B]=pair(u,v);
   if(W>B){
    hit++;
    assert(w[U]<Math.min(w[1],w[2],w[4]-Math.max(w[1],w[2])));
   }
   if(W-B>peak){peak=W-B;observed=[W,B]}
  }
 }
 const possible=A.some(r=>A.some(a=>A.some(b=>h*r<Math.min(a,b-a))));
 assert.equal(!!hit,possible);
 console.log(JSON.stringify({h,A,usedWeightVectors:A.length**(m+2),hit,peak,observed}));
}
census();
for(const h of [1,2,3,4]){
 for(const A of [[0,1],[1,100],[0,1,2],[0,1000,1001],[1,2,3],[1,3,7],[1,8,17]])hard(h,A);
}
// Full activation for h=1, all tagged positions of x,y weight 1,
// (1,z) weight 2, the single filler position weight 0.
const cost=w=>Array.from({length:16},(_,i)=>w.reduce((s,c,j)=>s+(i&bit(j)?c:0),0));
const ex=pair(optimize(table([11,5,6,4,8],4),cost([1,1,2,0])),
              optimize(table([1,2],4),cost([1,1,0,0])));
assert.deepEqual(ex,[5,4]);console.log('Four-object example W,B:',ex,'All checks passed.');
