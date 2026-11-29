'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),score=require('../assets/gorelick-core.js');
for(const n of [4,10])for(let mask=0;mask<2**n;mask++){const a=Array.from({length:n},(_,i)=>(mask>>i)&1);const s=a.reduce((x,y)=>x+y,0);assert.deepEqual(score(a,n,true),{answered:n,score:s,band:n===4?(s<2?'low':s<3?'mid':'high'):(s<3?'low':s<7?'mid':'high')});}
for(const n of [4,10]){const a=Array(n).fill(1);assert.equal(score(a,n,false).score,null);a[n-1]=null;assert.equal(score(a,n,true).score,null);a[n-1]='1';assert.equal(score(a,n,true).score,null);}
assert.equal(score([1,1,0,0,1,1,1,1,1,1],4,true).score,2);
const h=fs.readFileSync('index.html','utf8'),p=fs.readFileSync('pediatria-gorelick.html','utf8'),sw=fs.readFileSync('sw.js','utf8');assert.match(h,/id:'gorelick',category:'Pediatría'/);assert.match(h,/pediatria-gorelick\.html/);assert.equal((p.match(/data-i="/g)||[]).length,10);assert.match(p,/9113963/);
for(const name of ['pediatria-gorelick.html','assets/gorelick-core.js','assets/gorelick-ui.js']){const b=fs.readFileSync(name),hash=require('node:crypto').createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');assert.ok(sw.includes('"./'+name+'":"'+hash+'"'));}
console.log('PASS Gorelick: 1040 combinations, age gate, missing data, catalog and offline hashes.');
