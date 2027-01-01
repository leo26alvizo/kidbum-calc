'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const root={};const ctx=vm.createContext({window:root});
for(const file of ['pharma-pro-expansion.js','pharma-pro-guides-plus.js','pharma-pro-expansion-index-v01043.js','pharma-broad-index-v01058.js','pharma-expansion-v01084.js','pharma-vademecum-2026.js','pharma-mexico-pediatric-v0153.js','pharma-unified-v01511.js','pharma-pro-core.js','pharma-packshots.js'])vm.runInContext(fs.readFileSync('assets/'+file,'utf8'),ctx,{filename:file});
const P=root.KidBumPharmaPackshots,L=root.KidBumPharmaCore;
const raw=fs.readFileSync('assets/pharma-pisa-atlas.jpg');
assert.equal(crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),'91a9442ad721d8317c9a1749d5f4243280062c1f');
assert.equal(L.records.length,1762);
for(const [id,p] of Object.entries(P.byId)){assert.ok(L.byId[id],'Unmatched photo '+id);assert.ok(Number.isInteger(p.cell)&&p.cell>=0&&p.cell<77);assert.ok(p.brand&&p.page>=10&&p.page<=48&&p.form);}
let photos=0,illustrations=0;for(const m of L.records){const p=P.descriptor(m);if(p.kind==='photo')photos++;else{assert.equal(p.kind,'illustration');assert.ok(p.form);illustrations++;}}
assert.equal(photos,58);assert.equal(photos+illustrations,L.records.length);
assert.equal(P.descriptor(L.byId.amoxicilina).kind,'illustration');
assert.equal(P.descriptor(L.byId.amoxicilina).form,'bottle');
assert.equal(P.descriptor(L.byId['amoxicilina-clavulanato']).brand,'Amoxiclav');
assert.equal(P.descriptor(L.byId['kb84-insulina-glargina-u-300']).kind,'illustration');
assert.equal(P.descriptor(L.byId['mometasona-topica']).kind,'illustration');
assert.equal(P.descriptor(L.byId['ciprofloxacino-oftalmico']).kind,'illustration');
console.log('PASS '+photos+' photo-matched records, '+illustrations+' illustrative fallbacks; all '+L.records.length+' covered');
