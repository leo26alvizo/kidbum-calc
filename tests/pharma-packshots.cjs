'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const root={};const ctx=vm.createContext({window:root});
for(const file of ['pharma-pro-expansion.js','pharma-pro-guides-plus.js','pharma-pro-expansion-index-v01043.js','pharma-broad-index-v01058.js','pharma-expansion-v01084.js','pharma-vademecum-2026.js','pharma-mexico-pediatric-v0153.js','pharma-unified-v01511.js','pharma-pro-core.js','pharma-packshots.js'])vm.runInContext(fs.readFileSync('assets/'+file,'utf8'),ctx,{filename:file});
const P=root.KidBumPharmaPackshots,L=root.KidBumPharmaCore;
const raw=fs.readFileSync('assets/pharma-pisa-atlas.jpg');
assert.equal(crypto.createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),'91a9442ad721d8317c9a1749d5f4243280062c1f');
assert.equal(L.records.length,1762);
for(const [id,p] of Object.entries(P.byId)){assert.ok(L.byId[id],'Unmatched photo '+id);assert.ok(Number.isInteger(p.cell)&&p.cell>=0&&p.cell<77);assert.ok(p.brand&&p.page>=10&&p.page<=48&&p.form);}
const recreated=fs.readFileSync('assets/pharma-recreated-atlas.png');
assert.equal(crypto.createHash('sha1').update('blob '+recreated.length+'\0').update(recreated).digest('hex'),'624c69cf65fb2edc1c097f02809958f647ce4b47');
const counts={photo:0,'online-photo':0,recreation:0};for(const m of L.records){const p=P.descriptor(m);assert.ok(Object.hasOwn(counts,p.kind));counts[p.kind]++;if(p.kind==='recreation')assert.ok(Number.isInteger(p.cell)&&p.cell>=0&&p.cell<9);}
assert.equal(counts.photo,58);assert.equal(counts['online-photo'],23);assert.equal(counts.recreation,1681);for(const [id,x] of Object.entries(P.online)){assert.ok(L.byId[id],id);assert.ok(x.image.startsWith('https://'));assert.ok(x.source.startsWith('https://'));}
assert.equal(P.descriptor(L.byId.amoxicilina).brand,'Amoxil');
assert.equal(P.formFor(L.byId.cefazolina),'vial');
assert.equal(P.descriptor(L.byId.cefazolina).kind,'online-photo');
assert.equal(P.descriptor(L.byId['amoxicilina-clavulanato']).brand,'Amoxiclav');
for(const id of ['kb84-insulina-glargina-u-300','mometasona-topica','ciprofloxacino-oftalmico'])assert.equal(P.descriptor(L.byId[id]).kind,'recreation');
console.log('PASS visual coverage',JSON.stringify(counts));
