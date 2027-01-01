'use strict';
/* Browser smoke for 643 previously mapped medicines and 923 deliberately unmapped index entries. */
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const cp=require('node:child_process'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/google-chrome-stable']
 .filter(Boolean).find(p=>fs.existsSync(p));
assert.ok(chrome,'Chrome required for Pharma browser smoke');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pharma-dx-'));
const page=fs.readFileSync(path.join(root,'pharma-pro.html'),'utf8');
const script="<script>\n"+
"window.addEventListener('load',()=>setTimeout(()=>{\n"+
" const tests=[];\n"+
" function check(name,run){try{const result=run();if(result===false)throw Error('False');tests.push({name,pass:true});}catch(e){tests.push({name,pass:false,message:String(e)});}}\n"+
" const $=selector=>document.querySelector(selector);\n"+
" const input=(selector,value)=>{const x=$(selector);if(!x)throw Error('Missing '+selector);x.value=value;x.dispatchEvent(new Event('input',{bubbles:true}));};\n"+
" check('Existing diagnosis links kept, expanded index and pending mappings explicit',()=>window.KidBumPharmaDiagnosisCatalog.coverage.total===1762&&window.KidBumPharmaDiagnosisCatalog.coverage.mapped>643&&window.KidBumPharmaDiagnosisCatalog.coverage.missing>0);\n"+
" check('Expanded clinical contexts',()=>window.KidBumPharmaDiagnosisCatalog.diagnoses.length>=250);\n"+
" check('Scoped pathways expanded to 31',()=>window.KidBumPharmaCore.conditions.length===31);\n"+
" check('No auto approval',()=>window.KidBumPharmaDiagnosisCatalog.coverage.verifiedIndependently===0);\n"+
" check('Card shows orientative mapped condition',()=>{const x=window.KidBumPharmaCore.byId.bimatoprost;return !!x&&window.KidBumPharmaDiagnosisCatalog.related(x.id)[0].name.includes('Glaucoma');});\n"+
" check('Opening medication displays diagnosis and warning',()=>{window.KidBumPharmaUI.openDrug('bimatoprost');const text=$('#pharma-ux-quick').textContent;return !$('#detail').classList.contains('hidden')&&text.includes('Glaucoma')&&text.includes('NO confirman indicación autorizada');});\n"+
" check('Dose is not invented for editorial association',()=>$('#pharma-ux-quick').textContent.includes('Esquema NO cotejado'));\n"+
" check('Disease tab opens',()=>{window.KidBumPharmaUI.closeDrug();$('[data-pharma-view=\"diseases\"]').click();return !$('#disease-finder').classList.contains('hidden');});\n"+
" check('Diagnoses search finds glaucoma',()=>{input('#quick-search','glaucoma');return $('#pharma-dx-status').textContent.includes('de 1762')&&$('#pharma-dx-results').textContent.includes('Glaucoma');});\n"+
" check('Inverse listing includes bimatoprost',()=>{const candidates=window.KidBumPharmaUnified.diseaseSearch('glaucoma').slice(0,18);const i=candidates.findIndex(x=>x.medicineIds.includes('bimatoprost'));const b=document.querySelectorAll('#pharma-dx-results .pharma-dx-entry>button')[i];if(!b)throw Error('Missing related disease');b.click();return $('#pharma-dx-results').textContent.includes('Bimatoprost');});\n"+
" check('Inverse linked medicine opens original detail',()=>{const b=[...document.querySelectorAll('#pharma-dx-results .pharma-dx-meds button')].find(x=>x.textContent.includes('Bimatoprost'));if(!b)throw Error('No bimatoprost');b.click();return !$('#detail').classList.contains('hidden')&&$('#pharma-ux-quick').textContent.includes('Glaucoma');});\n"+

" check('Medication hero and illustrative fallback',()=>{window.KidBumPharmaUI.openDrug('amoxicilina');const h=$('#pharma-ux-quick .pharma-detail-identity h2'),f=$('#pharma-ux-quick .pharma-packshot');return h.textContent==='Amoxicilina'&&parseFloat(getComputedStyle(h).fontSize)>=29&&f.querySelector('.pharma-packshot-recreated')?.getAttribute('src').includes('pharma-recreated-atlas.png')&&['online-photo','recreation'].includes(f.dataset.packKind);});\n"+
" check('Both detail modes contain identity and photo when matched',()=>{window.KidBumPharmaUI.openDrug('amoxicilina-clavulanato');return ['#pharma-ux-quick','#pharma-ux-full'].every(s=>{const x=$(s+' .pharma-packshot');return x&&x.querySelector('.pharma-packshot-original')?.getAttribute('src').includes('pharma-pisa-atlas.jpg')&&$(s+' .pharma-detail-identity h2').textContent.includes('Amoxicilina');});});\n"+
" check('Every record has a safe presentation descriptor',()=>{const P=window.KidBumPharmaPackshots;return window.KidBumPharmaCore.records.every(m=>['photo','online-photo','recreation'].includes(P.descriptor(m).kind))&&P.descriptor(window.KidBumPharmaCore.byId.amoxicilina).kind==='online-photo'&&P.descriptor(window.KidBumPharmaCore.byId['kb84-insulina-glargina-u-300']).kind==='recreation';});\n"+
" check('Disease selected from the unified index has a prominent heading',()=>{window.KidBumPharmaUI.closeDrug();$('[data-pharma-view=\"diseases\"]').click();input('#quick-search','glaucoma');const e=window.KidBumPharmaUnified.diseaseSearch('glaucoma')[0];if(!window.KidBumPharmaDiagnosisIndexUI.open(e.key))return false;const h=$('.pharma-dx-entry[data-expanded=\"true\"] .pharma-disease-identity h2');return h&&h.textContent===e.title&&parseFloat(getComputedStyle(h).fontSize)>=29;});\n"+
" check('No horizontal overflow',()=>document.documentElement.scrollWidth<=window.innerWidth+4);\n"+
" check('No uncaught runtime errors',()=>window.__pharmaDxErrors.length===0);\n"+
" const out=document.createElement('output');out.id='pharma-dx-qa';out.dataset.results=encodeURIComponent(JSON.stringify(tests));document.body.append(out);\n"+
"},250));\n</script>";
let fixture=page.replace('<body><main>','<body><script>window.__pharmaDxErrors=[];window.addEventListener("error",e=>window.__pharmaDxErrors.push(String(e.message)));</script><main>');
assert.notEqual(fixture,page);
fixture=fixture.replace('</body>',script+'</body>');
const fixtureFile=path.join(root,'.pharma-dx-qa-'+process.pid+'.html');
fs.writeFileSync(fixtureFile,fixture);
try{
 const r=cp.spawnSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
  '--no-first-run','--allow-file-access-from-files','--disable-extensions','--virtual-time-budget=6000',
  '--window-size=390,844','--user-data-dir='+path.join(dir,'profile'),'--dump-dom','file://'+fixtureFile],
 {cwd:root,encoding:'utf8',timeout:40000,maxBuffer:8*1024*1024});
 assert.equal(r.status,0,'Chrome failed: '+String(r.stderr).slice(-1200));
 const m=r.stdout.match(/id="pharma-dx-qa" data-results="([^"]+)"/);
 assert.ok(m,'Browser report missing: '+String(r.stderr).slice(-800));
 const tests=JSON.parse(decodeURIComponent(m[1]));
 for(const x of tests)console.log((x.pass?'PASS':'FAIL')+' '+x.name+(x.message?' :: '+x.message:''));
 assert.equal(tests.filter(x=>!x.pass).length,0,'Pharma diagnosis browser regression');
 console.log('PASS diagnosis browser integration: '+tests.length+' Chrome checks');
}finally{fs.rmSync(fixtureFile,{force:true});fs.rmSync(dir,{recursive:true,force:true});}
