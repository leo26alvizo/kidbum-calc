'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process'),os=require('node:os'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'psiquiatria.html'),'utf8');
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/google-chrome-stable'].filter(Boolean).find(fs.existsSync);
assert.ok(chrome,'Chromium required');
const fixture=path.join(root,'.psychiatry-studio-qa-'+process.pid+'.html');
const injected='<script>('+function(){
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],results=[];
 const check=(name,fn)=>{try{if(fn()!==true)throw Error('false');results.push({name,ok:true})}catch(e){results.push({name,ok:false,error:String(e)})}};
 const open=id=>{location.hash=id;window.dispatchEvent(new HashChangeEvent('hashchange'))};
 const choose=(i,v)=>$('[data-choice-field="'+i+'"][data-choice-value="'+v+'"]').click();
 const fit=()=>document.documentElement.scrollWidth<=window.innerWidth+1;
 window.addEventListener('load',()=>{
  check('Original catalog: 57 resources, no redesigned cards, detail style disabled',()=>all('#tiles .tile').length===57&&all('#tiles .studio-icon svg').length===0&&$('#studio-detail-style').media==='not all'&&fit());
  open('phq9');
  check('nine unanswered accessible fields',()=>$('#studio-detail-style').media==='all'&&document.body.classList.contains('studio-detail')&&all('#fields fieldset').length===9&&$('#answered').textContent.startsWith('0 de 9')&&$('#progress-percent').textContent==='0%'&&$('#f0').hidden&&fit());
  choose(8,1);
  check('early safety alert and progress',()=>!$('#live-alert').hidden&&$('#progress-percent').textContent==='11%'&&$('[data-choice-field="8"][data-choice-value="1"]').getAttribute('aria-pressed')==='true');
  for(let i=0;i<8;i++)choose(i,1);
  $('#form').requestSubmit();
  check('result preserves PHQ9 score and red alert',()=>!$('#result').hidden&&$('#output').textContent.includes('9 / 27')&&$('.studio-score.psych-red')&&$('#step-result').getAttribute('aria-current')==='step'&&fit());
  check('all clinical content visible with safety section',()=>$('#clinical-output').textContent.includes('Conducta terapéutica')&&$('#clinical-output').textContent.includes('Farmacología')&&$('#clinical-output').textContent.includes('Banderas rojas'));
  choose(8,0);
  check('stale result invalidated after change',()=>$('#result').hidden&&$('#step-result').disabled&&$('#live-alert').hidden);
  $('#example').click();$('#form').requestSubmit();
  check('example remains functional',()=>!$('#example-note').hidden&&!$('#result').hidden&&$('#progress-percent').textContent==='100%');
  open('asq');
  check('non-points answers do not expose internal codes',()=>all('[data-choice-field="0"] .studio-choice-point').length===0);
  open('mse');
  check('template supports text fields',()=>all('#fields textarea').length>0&&fit());
  open('qtc');
  $('#example').click();$('#form').requestSubmit();
  check('numeric input and result work',()=>$('#output').textContent.includes('QTc')&&!$('#result').hidden&&fit());
  open('mexico');
  check('documentary resource has no false calculator',()=>$('#form').hidden&&$('#studio-steps').hidden&&!$('#reference-panel').hidden);
  open('phq9');$('#theme').click();
  check('theme toggle works',()=>localStorage.getItem('kidbum-theme')===(document.documentElement.classList.contains('dark')?'dark':'light')&&fit());
  location.hash='';window.dispatchEvent(new HashChangeEvent('hashchange'));
  check('Return restores original catalog',()=>!$('#catalog').hidden&&$('#detail').hidden&&$('#studio-detail-style').media==='not all'&&!document.body.classList.contains('studio-detail')&&all('#tiles .tile').length===57&&fit());
  const o=document.createElement('output');o.id='psych-studio-qa';o.dataset.report=encodeURIComponent(JSON.stringify(results));document.body.append(o)
 })
}.toString()+')();</script>';
fs.writeFileSync(fixture,html.replace('</body>',injected+'</body>'));const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'psych-studio-'));
try{for(const [w,h] of [[390,844],[1366,900]]){const p=cp.spawnSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--allow-file-access-from-files','--disable-extensions','--virtual-time-budget=6000','--window-size='+w+','+h,'--user-data-dir='+path.join(tmp,'profile'+w),'--dump-dom','file://'+fixture],{cwd:root,encoding:'utf8',timeout:60000,maxBuffer:12*1024*1024});assert.equal(p.status,0,(p.stderr||'').slice(-1000));const m=p.stdout.match(/id="psych-studio-qa" data-report="([^"]+)"/);assert.ok(m,'Missing browser QA report');const results=JSON.parse(decodeURIComponent(m[1]));for(const r of results)console.log(w,r.ok?'PASS':'FAIL',r.name,r.error||'');assert.equal(results.filter(r=>!r.ok).length,0,'Studio browser test failures at '+w)}}finally{fs.rmSync(fixture,{force:true});fs.rmSync(tmp,{recursive:true,force:true})}
