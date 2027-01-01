'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root={};const ctx=vm.createContext({window:root});
for(const file of ['pharma-pro-expansion.js','pharma-pro-guides-plus.js','pharma-pro-expansion-index-v01043.js','pharma-broad-index-v01058.js','pharma-expansion-v01084.js','pharma-vademecum-2026.js','pharma-mexico-pediatric-v0153.js','pharma-unified-v01511.js','pharma-pro-core.js','pharma-drug-diagnoses-v01050.js','pharma-antibioticos-v01088.js','pharma-therapeutic-lines-v01089.js'])vm.runInContext(fs.readFileSync('assets/'+file,'utf8'),ctx,{filename:file});
const U=root.KidBumPharmaUnified,L=root.KidBumPharmaCore,G=U.build(),V=root.KidBumVademecumData,M=root.KidBumPharmaMexicoPediatric;
const source=U.sourceCoverage();assert.equal(source.pdf,192);assert.equal(source.excel,78);assert.equal(source.pdfMapped,192);assert.equal(source.excelMapped,78);assert.equal(source.added,15);
assert.equal(L.records.length,1762);assert.equal(new Set(L.records.map(x=>x.id)).size,L.records.length);
assert.equal(new Set(L.records.flatMap(m=>U.related(m.id).map(x=>x.key))).size,192);
assert.equal(new Set(L.records.flatMap(m=>U.presentations(m.id).map(x=>x.row))).size,78);
assert.ok(U.related('amoxicilina').length);assert.ok(U.related('carboprost').length);assert.ok(U.presentations('paracetamol').length);assert.ok(U.presentations('solucion-salina').some(x=>x.row===94));assert.ok(U.presentations('ringer-lactato').some(x=>x.row===94));
assert.ok(!U.related('lidocaina-iv').some(r=>r.key==='v26-100'),'Local anesthesia dose cannot be applied to antiarrhythmic IV lidocaine');
assert.ok(L.search('Tempra').some(m=>m.id==='paracetamol'));assert.ok(U.searchDrugs('glaucoma').includes('bimatoprost'));
assert.ok(U.drugLinks('carboprost').length);assert.ok(U.drugLinks('racecadotrilo').every(x=>x.role!=='first'));
for(const d of G.diseases)for(const e of d.links){assert.ok(L.byId[e.id]);assert.ok(U.drugLinks(e.id).includes(e));if(!e.source)assert.ok(['document','editorial'].includes(e.role));}
assert.ok(G.diseases.some(d=>d.links.some(e=>e.role==='first')));assert.ok(G.diseases.some(d=>d.links.some(e=>e.role==='second')));
assert.ok(G.coverage.unlinked>0,'Unverified entries must remain explicitly pending');
const page=fs.readFileSync('pharma-pro.html','utf8');assert.ok(!page.includes('<details id="vad26"'));assert.ok(!page.includes('<details id="mx-ped"'));assert.ok(page.indexOf('pharma-unified-v01511.js')<page.indexOf('pharma-pro-core.js'));
console.log('PASS integrated source records and graph',JSON.stringify(G.coverage));
