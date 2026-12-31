'use strict';
// Independent structural check for the four-test corollary. Enumerate
// every interval family with a private test for each member. Duplicates
// cannot occur in such families. All nonempty observation masks per row.
// Uses actual private row and pair labels; does not enumerate image maps.
const assert=require('node:assert/strict');
function size(n){let s=0;for(;n;n&=n-1)s++;return s}
function irredundant(n){
 const ints=[];for(let l=0;l<n;l++)for(let r=l;r<n;r++)ints.push((1<<(r+1))-(1<<l));
 const families=[];
 for(let c=0;c<(1<<ints.length);c++)if(size(c)<=n){
  const active=ints.filter((_,i)=>c&(1<<i)),pri=active.map(x=>0),twos=[];
  for(let t=0;t<n;t++){
   const members=[];active.forEach((s,k)=>{if(s&(1<<t))members.push(k)});
   if(members.length===1)pri[members[0]]|=1<<t;
   if(members.length===2)twos.push([t,...members]);
  }
  if(pri.every(Boolean))families.push({pri,twos});
 }
 return families;
}
let all=0,patterns=0,residual=0;
for(let n=1;n<=4;n++){
 const families=irredundant(n);
 for(let d=2;d<=4;d++){
  const top=(1<<d)-1;
  for(let idx=0;idx<top**n;idx++){
   patterns++;
   let s=idx;const T=[];
   for(let t=0;t<n;t++){T.push(1+s%top);s=Math.floor(s/top)}
   const L=new Uint16Array(1<<n);
   for(let x=1;x<L.length;x++)for(let j=0;j<n;j++)if(x&(1<<j))L[x]|=T[j];
   let delta2=0;
   for(let a=0;a<n;a++)for(let b=a+1;b<n;b++)for(let c=b+1;c<n;c++)for(let e=c+1;e<=n;e++){
    const p=L[(1<<b)-(1<<a)],k=L[(1<<c)-(1<<b)],q=L[(1<<e)-(1<<c)];
    delta2=Math.max(delta2,Math.min(size(p),size(q),size(k&~(p|q))));
   }
   let bound=0;
   for(const {pri,twos} of families){
    all++;let edge='',labels=0,right=0,left=0;
    for(const [t,x,y] of twos){
     const p=L[pri[x]],q=L[pri[y]],k=T[t]&~(p|q);
     if(!k)continue;
     if(edge)assert.equal(edge,x+','+y);
     edge=x+','+y;labels|=k;left=size(p);right=size(q);
     if(pri.length>=3){
       assert.equal(pri.length,3);
       assert.equal(pri[x],1<<(t-1));assert.equal(pri[y],1<<(t+1));
     }
    }
    if(edge){residual++;const upper=Math.min(left,right,size(labels));assert(upper<=delta2);
     bound=Math.max(bound,upper)}
   }
   assert.equal(bound,delta2);
  }
 }
 console.log({n,irredundantFamilies:families.length});
}
console.log({patterns,all,residual});
console.log('All structural checks passed.');
