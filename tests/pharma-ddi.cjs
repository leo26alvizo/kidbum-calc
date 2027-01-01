'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const root={};const c=vm.createContext({window:root});
for(const file of ['pharma-pro-expansion.js','pharma-pro-guides-plus.js','pharma-pro-expansion-index-v01043.js','pharma-broad-index-v01058.js','pharma-expansion-v01084.js','pharma-vademecum-2026.js','pharma-mexico-pediatric-v0153.js','pharma-unified-v01511.js','pharma-pro-core.js','pharma-ddi.js'])vm.runInContext(fs.readFileSync('assets/'+file,'utf8'),c);
const D=root.KidBumPharmaDDI,L=root.KidBumPharmaCore,C=D.coverage();
assert.equal(C.records,1762);assert.ok(C.pairs>100);assert.equal(C.missing.length,0,JSON.stringify(C.missing));assert.ok(C.linked<C.records);
for(const r of D.rules){assert.ok(r.source.url.startsWith('https://'));assert.ok(r.action&&r.monitor&&r.scope);for(const a of r.a)for(const b of r.b)if(a!==b){assert.ok(D.compare(a,b).findings.includes(r));assert.ok(D.compare(b,a).findings.includes(r));}}
for(const [a,b,t] of [['sildenafil','nitroglicerina','red'],['simvastatina','claritromicina','red'],['linezolid','sertralina','orange'],['meropenem','valproato','orange'],['espironolactona','losartan','orange'],['levotiroxina','kb58-carbonato-de-calcio','yellow'],['apixaban','ketoconazol-topico','gray'],['paracetamol','amoxicilina','gray'],['ceftriaxona','ringer-lactato','orange']]){assert.equal(D.compare(a,b).level,t);assert.equal(D.compare(a,b).safe,false)}
assert.equal(D.compare('paracetamol','paracetamol').status,'duplicate');assert.equal(D.compare('','x').status,'invalid');assert.equal(D.evaluate(['sildenafil','nitroglicerina','paracetamol']).pairs.length,3);assert.equal(D.evaluate(['sildenafil','nitroglicerina','paracetamol']).pairs[0].level,'red');assert.equal(D.evaluate(['x']).valid,false);
for(const m of L.records)assert.ok(Array.isArray(D.related(m.id)));
const page=fs.readFileSync('pharma-pro.html','utf8');assert.ok(page.indexOf('pharma-ddi.js')<page.indexOf('pharma-pro-reconciliation-v01042.js'));assert.ok(page.indexOf('pharma-ddi-ui.js')<page.indexOf('pharma-pro-ui.js'));
console.log('PASS interaction engine',JSON.stringify(C));
for(const [a,b,t] of [['tadalafil','nitroglicerina','red'],['sacubitrilo-valsartan','enalapril','red'],['sacubitrilo-valsartan','kb84-amlodipino-benazepril','red'],['rivaroxaban','rifampicina','orange']]){assert.equal(D.compare(a,b).level,t);assert.equal(D.compare(b,a).level,t)}
for(const [a,b] of [['paracetamol','naproxeno-paracetamol'],['insulina-glargina','kb84-insulina-glargina-u-300'],['litio','kb58-litio-carbonato']]){assert.equal(D.compare(a,b).status,'overlap');assert.ok(D.compare(a,b).shared.length);assert.equal(D.compare(a,b).safe,false)}
assert.equal(D.compare('constructor','paracetamol').status,'invalid');
assert.equal(D.coverage().pairs,251);assert.equal(D.coverage().linked,120);
