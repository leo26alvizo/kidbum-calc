'use strict';
// Gorelick et al. Pediatrics 1997;99:e6. Pringle et al. 2011, table 2.
function score(a,n,age){
 if(![4,10].includes(n)||!Array.isArray(a))return {answered:0,score:null,band:null};
 const v=Array.from({length:n},(_,i)=>a[i]),answered=v.filter(x=>x===0||x===1).length;
 if(age!==true||answered!==n)return {answered,score:null,band:null};
 const s=v.reduce((x,y)=>x+y,0);return {answered,score:s,band:s>=(n===4?3:7)?"high":s>=(n===4?2:3)?"mid":"low"};
}
if(typeof module==='object'&&module.exports)module.exports=score;else window.KidBumGorelick=score;
