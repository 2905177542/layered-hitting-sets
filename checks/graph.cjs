'use strict';
// Three ways to recognize failure of Theorem 4.1 for a single layer.
// All labeled undirected connected simple graphs of order <=6.
// U can be empty or full. The rest of the observation system can be
// completed by a second layer seeing every test.
const assert=require('node:assert/strict');
function atoms(M){const a=[];for(;M;M&=M-1)a.push(M&-M);return a}
const ix=b=>31-Math.clz32(b);
let graphs=0,patterns=0,bad=0;
for(let n=1;n<=6;n++){
 const V=(1<<n)-1,pts=atoms(V),edges=[];
 for(const a of pts)for(const b of pts)if(a<b)edges.push([a,b]);
 for(let m=0;m<1<<edges.length;m++){
  const adj=new Uint8Array(n);
  for(const bit of atoms(m)){
   const [a,b]=edges[ix(bit)];adj[ix(a)]|=b;adj[ix(b)]|=a;
  }
  const N=new Uint8Array(V+1);
  for(let S=1;S<=V;S++)N[S]=N[S&(S-1)]|adj[ix(S&-S)];
  function component(S,x){let r=x;while((N[r]&S&~r)!==0)r|=N[r]&S;return r}
  if(component(V,1)!==V)continue;graphs++;
  const conn=[];for(let x=1;x<=V;x++)if(component(x,x&-x)===x)conn.push(x);
  // Compute every shared point where a pair of globally private supports
  // has a joint occurrence but neither private part visible in this layer.
  const pair=new Uint8Array(V+1);
  for(const a of conn)for(const b of conn)if(a<b&&(a&b)&&(a&~b)&&(b&~a))pair[a^b]|=a&b;
  // Include all supersets of the private parts as possible missing sets.
  for(const x of pts)for(let u=0;u<=V;u++)if(u&x)pair[u]|=pair[u^x];
  const bypass=new Uint8Array(V+1);
  for(const p of pts)for(const r of pts)if(p<r)
   bypass[p|r]=component(V^p,r)&component(V^r,p);
  for(const x of pts)for(let u=0;u<=V;u++)if(u&x)bypass[u]|=bypass[u^x];
  function ok(U){
   if(!U||U===V)return true;
   if(component(U,U&-U)!==U)return false;
   let ends=0;
   for(const x of atoms(U)){
    const g=atoms(N[x]&U).length;
    if(g>2)return false;if(g<=1)ends|=x;
   }
   if(!ends)return false;
   for(let J=V^U;J;){
    const S=component(J,J&-J),A=N[S]&U;
    if(!(A&ends)||(A&(A-1)))return false;J^=S;
   }
   return true;
  }
  for(let U=0;U<=V;U++){
   patterns++;const J=V^U;
   assert.equal(pair[U]&J,bypass[U]&J);
   assert.equal(ok(U),!(bypass[U]&J));if(!ok(U))bad++;
  }
 }
}
console.log({graphs,patterns,bad,disagreements:0});
