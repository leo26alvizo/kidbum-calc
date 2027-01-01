'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={};const c={window:w};vm.runInNewContext(fs.readFileSync('assets/pharma-label-lookup-v01049.js','utf8'),c);const E=w.KidBumPharmaExternalLabels;
assert.equal(E.records.length,20);assert.equal(new Set(E.records.map(r=>r.id)).size,20);
for(const r of E.records){assert.ok(r.url.includes(r.setid)&&r.product&&r.scope&&r.sections.length&&r.limits.length&&r.regimens.length);assert.equal(E.localStatus({id:r.id}),'partial');}
assert.equal(E.localStatus({id:'unknown'}),'pending');
assert.equal(E.defaultTerm({id:'cefalexina',name:'Cefalexina'}),'cephalexin');
assert.ok(E.byId.loratadina.regimens[1][1].includes('5 mg'));assert.ok(E.byId.amoxicilina.regimens[1][1].includes('mg/kg/DÍA'));
assert.match(fs.readFileSync('assets/pharma-pro-ui.js','utf8'),/renderDose\(med\)/);console.log('PASS scoped posology references; no automatic dosing');

assert.equal(E.coverageStatus({id:'unknown'}),'pending');assert.ok(E.searchDose('giardia').includes('nitazoxanida'));assert.equal(E.byId.montelukast.regimens.length,6);

assert.ok(E.byId.cefazolina.regimens.some(x=>x[1].includes('mg/kg/DÍA')));assert.ok(E.byId['sacubitrilo-valsartan'].limits.some(x=>x.includes('36 h')));
